// Estado global de Opinea.
// Hoy guarda en el navegador (localStorage); todas las lecturas/escrituras pasan por
// estas funciones para poder cambiarlas por un backend (Supabase/Firebase) sin tocar las vistas.
import { reactive, computed, watch } from 'vue'
import { negociosIniciales } from './data/negocios.js'
import { comunidadesIniciales } from './data/comunidades.js'
import { categoriaPorId, CIUDADES } from './data/categorias.js'
import { DEPARTAMENTOS, provinciaDe } from './data/ubicaciones.js'

const CLAVE = 'opinea_v2'
const VERSION_DATOS = 3 // v3: tendencias del momento y opiniones largas de ejemplo

// Opiniones largas: hasta 280 caracteres se ven completas, hasta 600 con «Ver más» y más largas en un popup.
export const MAX_OPINION = 1000
export const CORTE_VER_MAS = 280
export const CORTE_POPUP = 600

// Coordenadas aproximadas de cada ciudad (centro)
export const COORDS = {
  Lima: [-12.0464, -77.0428], Cusco: [-13.5319, -71.9675], Arequipa: [-16.409, -71.5375], Trujillo: [-8.1091, -79.0215],
  Piura: [-5.1945, -80.6328], 'Máncora': [-4.1036, -81.0475], Paracas: [-13.8333, -76.25], Iquitos: [-3.7491, -73.2538],
  Chiclayo: [-6.7714, -79.8409], 'Cañete': [-13.0767, -76.3871], Puno: [-15.8402, -70.0219], Huaraz: [-9.5278, -77.5278]
}

function semillaCoords(n) {
  // Ubica cada negocio cerca del centro de su ciudad (dispersión estable por id)
  const [la, lo] = COORDS[n.ciudad] || COORDS.Lima
  let h = 0; for (const c of n.id) h = (h * 33 + c.charCodeAt(0)) >>> 0
  return [la + ((h % 1000) / 1000 - 0.5) * 0.08, lo + (((h >> 10) % 1000) / 1000 - 0.5) * 0.08]
}

const iniciales = [...negociosIniciales(cat => categoriaPorId[cat]?.aspectos || []), ...comunidadesIniciales()]
  .map(n => ({ ...n, coords: n.tipo === 'lugar' ? semillaCoords(n) : null }))

function cargar() {
  try {
    const raw = JSON.parse(localStorage.getItem(CLAVE) || 'null')
    if (!raw) return null
    if (raw.version === VERSION_DATOS) return raw
    // Versión anterior: conservamos preferencias y las opiniones propias, regeneramos el resto
    const propias = (raw.negocios || []).flatMap(n => n.resenas.filter(x => x.propia).map(x => ({ ...x, negocioId: n.id, negocio: n })))
    const negocios = structuredClone(iniciales)
    for (const p of propias) {
      let n = negocios.find(x => x.id === p.negocioId)
      if (!n) { n = { ...p.negocio, tipo: 'lugar', resenas: [] }; negocios.push(n) }
      const { negocioId, negocio, ...resena } = p
      n.resenas.unshift({ comentarios: [], guardados: 0, ...resena })
    }
    return { ...raw, version: VERSION_DATOS, negocios }
  } catch { /* almacenamiento bloqueado o corrupto */ }
  return null
}

const guardado = cargar()

export const estado = reactive({
  version: VERSION_DATOS,
  negocios: guardado?.negocios || iniciales,
  usuario: guardado?.usuario || null,               // { nombre, ciudad, foto }
  siguiendo: guardado?.siguiendo || [],              // ids de negocios
  meGusta: guardado?.meGusta || [],                  // ids de reseñas que avalé
  notis: guardado?.notis || [],                      // notificaciones (simulación hasta tener servidor)
  notisPaginas: guardado?.notisPaginas || [],        // páginas con notificaciones activadas
  notisPersonas: guardado?.notisPersonas || [],      // personas (@usuario) con notificaciones activadas
  notisDemo: guardado?.notisDemo || false,           // ya se cargaron los avisos de ejemplo
  guardados: guardado?.guardados || guardado?.listas || [], // ids de opiniones que guardé (privado; p. ej. recomendaciones para un viaje)
  misListas: guardado?.misListas || [],              // mis listas: [{ id, nombre, ops: [ids de opiniones] }]
  compartidos: guardado?.compartidos || [],          // ids de opiniones de otras personas que compartí en mi perfil (públicas)
  recientes: guardado?.recientes || [],              // búsquedas recientes
  ubicacion: guardado?.ubicacion || null,            // { lat, lng, ciudad, precisa }
  permisoUbicacion: guardado?.permisoUbicacion || 'pendiente', // pendiente | concedido | denegado | despues
  ciudadPreferida: guardado?.ciudadPreferida || '',
  mostrarEnPerfilPorDefecto: guardado?.mostrarEnPerfilPorDefecto ?? true, // preferencia para nuevas opiniones
  votos: guardado?.votos || {}                       // encuestas: id → opción que voté (0 o 1)
})
// Los debates de antes pasan a ser consultas públicas con encuesta (sus dos opciones, votos y respuestas se conservan)
function aConsulta(n) {
  if (n.comunidad || !Array.isArray(n.opciones) || n.opciones.length !== 2) return
  n.comunidad = true; n.tipo = 'comunidad'
  if (n.sub === 'debates') n.sub = '' // ya no se muestra «Debate» como subcategoría
  if (!n.creada) n.creada = (n.resenas || []).map(r => r.fecha).sort()[0] || new Date().toISOString()
}
estado.negocios.forEach(aConsulta)

// Datos guardados de antes: se suman los temas de ejemplo nuevos y los debates que ahora son VS
for (const ini of iniciales) {
  const n = estado.negocios.find(x => x.id === ini.id)
  if (!n) { estado.negocios.push(structuredClone(ini)); continue }
  if (ini.opciones && !n.opciones) {
    Object.assign(n, { nombre: ini.nombre, opciones: [...ini.opciones], votosBase: [...ini.votosBase], opinionesBase: ini.opinionesBase })
    n.resenas = [...n.resenas.filter(r => r.propia), ...structuredClone(ini.resenas)]
  }
}

watch(estado, val => {
  try { localStorage.setItem(CLAVE, JSON.stringify(val)) } catch { /* sin espacio o modo privado */ }
}, { deep: true })

// ---------- @usuario ----------
// Cada persona se identifica por su @usuario (único), no por su nombre: dos «Luis Gutiérrez» son perfiles distintos.
// Reglas: 3 a 20 caracteres, solo minúsculas, números, punto y guion bajo.
// Hasta tener backend, «único» se revisa contra los perfiles que la app conoce (los de ejemplo); con backend será contra todos.
export const USUARIO_MIN = 3, USUARIO_MAX = 20
export const USUARIO_RE = /^[a-z0-9._]{3,20}$/
export const aUsuario = t => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, USUARIO_MAX)
// @usuario del autor de una opinión o comentario (los de ejemplo lo derivan de su nombre)
export const usuarioDe = r => r.propia || r.propio ? estado.usuario?.usuario || '' : r.usuario || aUsuario(r.autor)

// Directorio de personas: @usuario → { usuario, nombre, foto, opiniones }
export const personas = computed(() => {
  const m = new Map()
  for (const n of estado.negocios) for (const r of n.resenas) {
    if (r.propia) continue
    const u = usuarioDe(r)
    if (!u) continue
    const p = m.get(u) || { usuario: u, nombre: r.autor, foto: '', opiniones: 0 }
    p.opiniones++
    m.set(u, p)
  }
  const yo = estado.usuario
  if (yo?.usuario) m.set(yo.usuario, { usuario: yo.usuario, nombre: [yo.nombre, yo.apellido].filter(Boolean).join(' '), foto: yo.foto || '', opiniones: estado.negocios.reduce((t, n) => t + n.resenas.filter(r => r.propia).length, 0), yo: true })
  return m
})
export const personaPorUsuario = u => personas.value.get((u || '').toLowerCase()) || null

// ¿Está libre? (mi propio @usuario actual cuenta como libre para mí)
export function usuarioLibre(u) {
  const p = personas.value.get(u)
  return !p || p.yo
}
// Sugerencia a partir del nombre: «David Cruz» → davidcruz; si está tomado, davidcruz2, davidcruz3…
export function sugerirUsuario(nombre, apellido = '') {
  let base = aUsuario(`${nombre}${apellido}`) || 'opinador'
  if (base.length < USUARIO_MIN) base = (base + 'opinea').slice(0, USUARIO_MAX)
  if (usuarioLibre(base)) return base
  for (let i = 2; ; i++) { const c = base.slice(0, USUARIO_MAX - String(i).length) + i; if (usuarioLibre(c)) return c }
}
// Perfiles creados antes del @usuario: se les asigna uno automáticamente (lo pueden cambiar en Configurar perfil)
// Fecha de alta en Opinea (para «Desde …» en el perfil). Perfiles anteriores: la de aceptar las políticas o hoy
// Descripción del perfil: máximo 60 caracteres (pedido de David, dic. 2026). Las más largas se recortan en la última palabra completa
export const MAX_BIO = 60
export const recortarBio = t => { const v = (t || '').trim(); if (v.length <= MAX_BIO) return v; const c = v.slice(0, MAX_BIO); return (c.replace(/\s+\S*$/, '') || c).replace(/[\s,;:.\-–]+$/, '') }
if (estado.usuario?.bio && estado.usuario.bio.length > MAX_BIO) estado.usuario.bio = recortarBio(estado.usuario.bio)
if (estado.usuario && !estado.usuario.desde) estado.usuario.desde = estado.usuario.politicas?.fecha || new Date().toISOString()
const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic']
// «Desde 07 Dic. 2026» el primer mes; luego «3 meses en Opinea»; desde el año, «2 años en Opinea»
export function antiguedad(iso) {
  if (!iso) return ''
  const d = new Date(iso), h = new Date()
  let m = (h.getFullYear() - d.getFullYear()) * 12 + h.getMonth() - d.getMonth()
  if (h.getDate() < d.getDate()) m--
  if (m < 1) return `Desde ${String(d.getDate()).padStart(2, '0')} ${MESES_CORTOS[d.getMonth()]}. ${d.getFullYear()}`
  if (m < 12) return `${m} ${m === 1 ? 'mes' : 'meses'} en Opinea`
  const a = Math.floor(m / 12)
  return `${a} ${a === 1 ? 'año' : 'años'} en Opinea`
}
if (estado.usuario && !estado.usuario.usuario) estado.usuario.usuario = sugerirUsuario(estado.usuario.nombre, estado.usuario.apellido)

// ---------- Cálculos ----------
// Nota de un lugar o tema: UNA PERSONA = UN VOTO.
// Si alguien opinó varias veces del mismo lugar (aunque sean 10 000 veces), se promedian sus notas y eso cuenta
// como una sola opinión: no sube el conteo, ni el promedio, ni el puesto en Tendencias o en el buscador.
// `total` = personas distintas que opinaron; `opiniones` = todas las publicadas; `conteo` reparte los votos de 1 a 5.
export const personaDe = r => r.propia ? 'yo' : '@' + usuarioDe(r) // «@» evita confundir a alguien llamado «yo» conmigo
// Opiniones con estrellas (las de un debate VS no tienen: eligen una opción)
export const conEstrellas = r => typeof r.estrellas === 'number' && r.estrellas > 0

// ---------- Debates VS ----------
// Dos opciones (p. ej. «Chejo VS Abraham»). UNA PERSONA = UN VOTO: si cambia de opinión, su voto se mueve, no se suma.
// Debates y consultas se fusionaron: todo es «Consulta pública». Una consulta puede llevar una encuesta de dos opciones (opcional)
export const tieneEncuesta = n => !!n?.comunidad && Array.isArray(n.opciones) && n.opciones.length >= 2 // de 2 a 4 opciones
// (Queda por compatibilidad: ya no hay debates sueltos, todos pasaron a ser consultas con encuesta)
export const esVS = n => !n?.comunidad && Array.isArray(n?.opciones) && n.opciones.length === 2
// Mi voto: el que marqué en la página; si no, la opción de mi última opinión
export function miVoto(n) {
  const v = estado.votos[n.id]
  if (Number.isInteger(v)) return v
  const ultima = n.resenas.filter(r => r.propia && Number.isInteger(r.opcion)).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]
  return ultima ? ultima.opcion : null
}
export function votosDe(n) {
  const k = n.opciones?.length || 2
  const votos = n.votosBase?.length === k ? [...n.votosBase] : Array(k).fill(0)
  const porPersona = new Map() // la última elección de cada persona
  for (const r of [...n.resenas].sort((a, b) => a.fecha.localeCompare(b.fecha))) if (!r.propia && Number.isInteger(r.opcion) && r.opcion < k) porPersona.set(personaDe(r), r.opcion)
  for (const o of porPersona.values()) votos[o]++
  const mio = miVoto(n)
  if (mio !== null) votos[mio]++
  const total = votos.reduce((a, b) => a + b, 0)
  // Porcentajes enteros que suman 100 (el redondeo que falta va a la opción con más votos)
  const pct = votos.map(x => total ? Math.round(x * 100 / total) : 0)
  if (total) pct[votos.indexOf(Math.max(...votos))] += 100 - pct.reduce((a, b) => a + b, 0)
  return { votos, total, pct, mio, opiniones: (n.opinionesBase || 0) + n.resenas.length }
}
// El voto es único: una vez que votas en un debate, no se puede cambiar
export function votar(n, i) { if (Number.isInteger(estado.votos[n.id])) return; estado.votos[n.id] = i }

export function resumen(n) {
  const resenas = (n.resenas || []).filter(conEstrellas)
  const porPersona = new Map()
  for (const r of resenas) {
    const quien = personaDe(r)
    const p = porPersona.get(quien) || { suma: 0, n: 0 }
    p.suma += r.estrellas; p.n++
    porPersona.set(quien, p)
  }
  const votos = [...porPersona.values()].map(p => p.suma / p.n)
  const conteo = [0, 0, 0, 0, 0]
  for (const v of votos) conteo[Math.min(5, Math.max(1, Math.round(v))) - 1]++
  const promedio = votos.length ? votos.reduce((a, b) => a + b, 0) / votos.length : 0
  // Comunidad: se cuentan sus comentarios (no tiene estrellas)
  if (n.comunidad) return { total: (n.opinionesBase || 0) + (n.resenas || []).length, opiniones: (n.opinionesBase || 0) + (n.resenas || []).length, promedio: 0, conteo, comunidad: true }
  // Debate VS: lo que cuenta para el puesto (Tendencias, buscador) son sus votos
  if (esVS(n)) { const v = votosDe(n); return { total: v.total, opiniones: v.opiniones, promedio: 0, conteo, vs: v } }
  return { total: votos.length, opiniones: resenas.length, promedio, conteo }
}

export function distanciaKm(n) {
  if (!estado.ubicacion || !n.coords || estado.ubicacion.lat == null) return null
  const [la1, lo1] = [estado.ubicacion.lat, estado.ubicacion.lng]
  const [la2, lo2] = n.coords
  const R = 6371, rad = x => x * Math.PI / 180
  const a = Math.sin(rad(la2 - la1) / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(rad(lo2 - lo1) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

// Ubicaciones guardadas antes sin ciudad (p. ej. «Moquegua»): se deduce la capital por el nombre del departamento
const ciudadDeEtiqueta = e => DEPARTAMENTOS.find(d => d.nombre === (e || '').split(', ').pop())?.ciudad || ''
export const ciudadActual = computed(() => estado.ubicacion?.ciudad || estado.ciudadPreferida || ciudadDeEtiqueta(estado.ubicacion?.etiqueta))

export function ciudadMasCercana(lat, lng) {
  let mejor = 'Lima', d = Infinity
  for (const c of CIUDADES) {
    const [la, lo] = COORDS[c]
    const dd = (la - lat) ** 2 + (lo - lng) ** 2
    if (dd < d) { d = dd; mejor = c }
  }
  return mejor
}

// ---------- Ubicación ----------
// Coordenadas → departamento, provincia y distrito (OpenStreetMap / Nominatim, gratis, sin clave).
// Solo se envían las coordenadas, una vez por consulta; nunca se publican. Si falla, se usa la ciudad más cercana.
const sinTildes = t => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
export async function lugarDeCoords(lat, lng) {
  const ctl = new AbortController()
  const corte = setTimeout(() => ctl.abort(), 7000)
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&accept-language=es`, { signal: ctl.signal })
    if (!r.ok) return null
    const a = (await r.json())?.address
    if (!a || a.country_code !== 'pe') return null
    const dep = sinTildes(a.state)
    const d = DEPARTAMENTOS.find(x => sinTildes(x.nombre) === dep) || DEPARTAMENTOS.find(x => dep.includes(sinTildes(x.nombre)))
    if (!d) return null
    // Distrito: el de nuestra lista que coincida (ciudad, pueblo, barrio…); si no está en la lista, el que diga el mapa
    const candidatos = [a.city, a.town, a.village, a.municipality, a.suburb, a.city_district, a.county].filter(Boolean)
    const enLista = candidatos.map(c => d.distritos.find(di => sinTildes(di) === sinTildes(c))).find(Boolean)
    const distrito = enLista || a.city || a.town || a.village || a.municipality || ''
    // Provincia según el ubigeo (no el texto del mapa), para que el filtro por provincia funcione
    const provincia = provinciaDe(d, distrito) || ''
    return { departamento: d.nombre, provincia, distrito, ciudad: d.ciudad, etiqueta: distrito ? `${distrito}, ${d.nombre}` : d.nombre }
  } catch { return null } finally { clearTimeout(corte) }
}

// Pide la ubicación al navegador y la traduce a distrito/provincia/departamento.
// `silencioso`: al abrir la app con el permiso ya dado, se actualiza sin molestar (si falla, se deja la anterior)
export function pedirUbicacion({ silencioso = false } = {}) {
  return new Promise(resolve => {
    if (!('geolocation' in navigator)) { if (!silencioso) estado.permisoUbicacion = 'denegado'; return resolve(false) }
    navigator.geolocation.getCurrentPosition(
      async p => {
        const { latitude: lat, longitude: lng } = p.coords
        const lugar = await lugarDeCoords(lat, lng)
        if (lugar) estado.ubicacion = { lat, lng, ciudad: lugar.ciudad, distrito: lugar.distrito, provincia: lugar.provincia, departamento: lugar.departamento, etiqueta: lugar.etiqueta, precisa: true }
        else if (!silencioso || !estado.ubicacion) estado.ubicacion = { lat, lng, ciudad: ciudadMasCercana(lat, lng), precisa: true }
        estado.permisoUbicacion = 'concedido'
        resolve(true)
      },
      () => { if (!silencioso) estado.permisoUbicacion = 'denegado'; resolve(false) },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 }
    )
  })
}

export function elegirCiudad(ciudad) {
  estado.ciudadPreferida = ciudad
  const [lat, lng] = COORDS[ciudad] || COORDS.Lima
  estado.ubicacion = { lat, lng, ciudad, precisa: false }
}

// Elegida en el selector (departamento → provincia → distrito). `ciudad` (capital del departamento) filtra;
// `provincia` y `distrito` afinan; `etiqueta` es lo que se muestra
export function elegirUbicacion({ ciudad = '', etiqueta = '', distrito = '', provincia = '', departamento = '' }) {
  estado.ciudadPreferida = ciudad
  const coords = COORDS[ciudad] || null
  estado.ubicacion = { lat: coords ? coords[0] : null, lng: coords ? coords[1] : null, ciudad, departamento, provincia, distrito, etiqueta: etiqueta || ciudad, precisa: false }
}
// Departamento elegido (objeto); para ubicaciones guardadas antes, se deduce por la etiqueta o la ciudad
export const departamentoActual = computed(() => {
  const u = estado.ubicacion
  if (!ciudadActual.value) return null
  return DEPARTAMENTOS.find(d => d.nombre === u?.departamento) || DEPARTAMENTOS.find(d => d.nombre === (u?.etiqueta || '').split(', ').pop())
    || DEPARTAMENTOS.find(d => d.ciudad === ciudadActual.value && d.nombre !== 'Callao') || null
})
// Provincia elegida (p. ej. «Ilo»); vacía si eligió todo el departamento
export const provinciaActual = computed(() => estado.ubicacion?.provincia || '')
// Zona que se muestra junto al logo: distrito, provincia o departamento elegido (o la ciudad del GPS)
export const zonaActual = computed(() => estado.ubicacion?.distrito || estado.ubicacion?.provincia || departamentoActual.value?.nombre || ciudadActual.value || '')
// Distrito elegido en el selector (p. ej. «Miraflores»); vacío si eligió todo el departamento
export const distritoActual = computed(() => estado.ubicacion?.distrito || '')
// Sin repetir: distrito y departamento con el mismo nombre («Moquegua, Moquegua») se muestran una vez
export const sinRepetir = t => [...new Set((t || '').split(', ').filter(Boolean))].join(', ')
export const etiquetaUbicacion = computed(() => sinRepetir(estado.ubicacion?.etiqueta) || ciudadActual.value)

// ---------- Acciones ----------
export const negocioPorId = id => estado.negocios.find(n => n.id === id)

export function agregarResena(negocioId, { estrellas, opcion = null, texto, aspectos, foto, fotos = [], enPerfil = true, menciones = [] }) {
  const n = negocioPorId(negocioId)
  if (!n) return null
  const r = {
    id: `${negocioId}-u${Date.now()}`,
    autor: estado.usuario?.nombre || 'Tú',
    color: '#6114f0',
    estrellas: opcion === null ? estrellas : null, ...(opcion === null ? {} : { opcion }), texto, aspectos, foto: foto || null, fotos: fotos.length ? fotos : (foto ? [foto] : []), menciones,
    fecha: new Date().toISOString(), likes: 0, propia: true, comentarios: [], guardados: 0,
    enPerfil, // si es false, no se lista en el perfil público (sigue visible en la página del negocio)
    ubicacion: etiquetaUbicacion.value || '' // dónde se publicó (la ubicación elegida o la del GPS)
  }
  n.resenas.unshift(r)
  if (opcion !== null) votar(n, opcion) // opinar en un debate VS también es votar
  return r
}

// «Chejo VS Abraham», «Chejo vs. Abraham» → ['Chejo', 'Abraham']; si no hay «vs», null
export function opcionesDeNombre(nombre) {
  const p = (nombre || '').split(/\s+vs\.?\s+/i).map(x => x.trim()).filter(Boolean)
  return p.length === 2 ? p : null
}

export function crearNegocio({ nombre, categoria, sub, ciudad, distrito }) {
  const id = 'n' + Date.now().toString(36)
  const cat = categoriaPorId[categoria]
  const esLugar = cat.tipo === 'lugar'
  const n = {
    id, tipo: cat.tipo, nombre: nombre.trim(), categoria, sub, ciudad: ciudad || '', distrito: distrito || '',
    precio: esLugar ? 2 : 0, atributos: [], foto: cat.fotos[0] || '', descripcion: 'Creado por la comunidad de Opinea.', verificado: false,
    historico: [0, 0, 0, 0, 0], resenas: [], seguidores: 0, creadoPorMi: true
  }
  // «Chejo VS Abraham» en Debates: se crea con sus dos opciones (se pueden corregir antes de publicar)
  const op = cat.subcategorias.find(x => x.id === sub)?.id === 'debates' ? opcionesDeNombre(n.nombre) : null
  if (op) n.opciones = op
  n.coords = esLugar ? semillaCoords(n) : null
  estado.negocios.push(n)
  return n
}

// ---------- Comunidades ----------
// Una pregunta abierta para conversar («¿Qué restobares en Lima recomiendan?»). Los comentarios no llevan estrellas.
export function crearComunidad({ pregunta, descripcion = '', categoria = 'vida', ciudad = '', distrito = '', online = false, opciones = null }) {
  const n = {
    id: 'k' + Date.now().toString(36), tipo: 'comunidad', comunidad: true, nombre: pregunta.trim(), descripcion: descripcion.trim(),
    categoria, sub: '', ciudad: online ? '' : ciudad, distrito: online ? '' : distrito, online,
    precio: 0, atributos: [], foto: '', verificado: false, historico: [0, 0, 0, 0, 0], seguidores: 0, coords: null,
    creada: new Date().toISOString(), resenas: [], creadoPorMi: true,
    // Encuesta (opcional): dos opciones para votar
    ...(opciones ? { opciones: opciones.map(o => o.trim()), votosBase: opciones.map(() => 0) } : {})
  }
  estado.negocios.push(n)
  return n
}
// Última actividad de una comunidad (su comentario más reciente o cuando se abrió)
export const actividadDe = n => [n.creada || '', ...n.resenas.map(r => r.fecha)].sort().pop()
export function haceCuanto(iso) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 6e4))
  if (m < 1) return 'Ahora'
  if (m < 60) return `Hace ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `Hace ${h} ${h === 1 ? 'hora' : 'horas'}`
  const d = Math.round(h / 24)
  return `Hace ${d} ${d === 1 ? 'día' : 'días'}`
}

export function alternarSeguir(id) {
  const i = estado.siguiendo.indexOf(id)
  i >= 0 ? estado.siguiendo.splice(i, 1) : estado.siguiendo.push(id)
}

export function alternarMeGusta(resena) {
  const i = estado.meGusta.indexOf(resena.id)
  if (i >= 0) { estado.meGusta.splice(i, 1); resena.likes-- } else { estado.meGusta.push(resena.id); resena.likes++ }
}

// Guardar (marcador): la opinión va a Perfil › Guardados, que solo veo yo
export function alternarGuardado(resena) {
  const i = estado.guardados.indexOf(resena.id)
  if (i >= 0) estado.guardados.splice(i, 1); else estado.guardados.push(resena.id)
  return i < 0
}
// Mis listas (p. ej. «Viaje a Cusco»): agrupan opiniones; se ven como pills en mi perfil
export function crearLista(nombre) {
  const l = { id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nombre: nombre.trim().slice(0, 30), ops: [] }
  estado.misListas.push(l)
  return l
}
export function alternarEnLista(listaId, opId) {
  const l = estado.misListas.find(x => x.id === listaId)
  if (!l) return false
  const i = l.ops.indexOf(opId)
  if (i >= 0) l.ops.splice(i, 1); else l.ops.unshift(opId)
  return i < 0
}
// Eliminar una opinión propia (QA BUG-14): sale de su página, de mis listas, guardados y compartidos
export function eliminarResena(id) {
  for (const n of estado.negocios) {
    const i = n.resenas.findIndex(r => r.id === id && r.propia)
    if (i >= 0) { n.resenas.splice(i, 1); break }
  }
  for (const l of estado.misListas) { const j = l.ops.indexOf(id); if (j >= 0) l.ops.splice(j, 1) }
  for (const k of ['guardados', 'compartidos']) { const j = estado[k].indexOf(id); if (j >= 0) estado[k].splice(j, 1) }
}
export function borrarLista(listaId) {
  const i = estado.misListas.findIndex(x => x.id === listaId)
  if (i >= 0) estado.misListas.splice(i, 1)
}
// Cambiar el orden de una lista: delta -1 (antes) o +1 (después)
export function moverLista(listaId, delta) {
  const i = estado.misListas.findIndex(x => x.id === listaId), j = i + delta
  if (i < 0 || j < 0 || j >= estado.misListas.length) return
  const [l] = estado.misListas.splice(i, 1); estado.misListas.splice(j, 0, l)
}
export function renombrarLista(listaId, nombre) {
  const l = estado.misListas.find(x => x.id === listaId)
  const n = nombre.trim().slice(0, 30)
  if (l && n) l.nombre = n
}
// «Compartir en mi perfil»: la opinión aparece en la pestaña Compartidos de mi perfil (la ve cualquiera que entre a él)
export function alternarCompartido(resena) {
  const i = estado.compartidos.indexOf(resena.id)
  if (i >= 0) { estado.compartidos.splice(i, 1); resena.compartidas = Math.max(0, (resena.compartidas || 0) - 1) }
  else { estado.compartidos.push(resena.id); resena.compartidas = (resena.compartidas || 0) + 1 }
  return i < 0
}
// Opinión por id, con su lugar o tema
export function buscarOpinion(id) {
  for (const n of estado.negocios) { const r = n.resenas.find(x => x.id === id); if (r) return { r, n } }
  return null
}
// Compartidos de otra persona. Datos de ejemplo hasta tener backend: cada persona comparte algunas opiniones ajenas (siempre las mismas)
export function compartidosDe(nombre) {
  const h = s => { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x }
  return estado.negocios.flatMap(n => n.resenas.filter(r => !r.propia && r.autor !== nombre && h(nombre + r.id) % 23 === 0).map(r => ({ r, n })))
    .sort((a, b) => b.r.fecha.localeCompare(a.r.fecha)).slice(0, 8)
}

export function comentar(resena, texto, menciones = []) {
  const t = texto.trim()
  if (!t) return
  resena.comentarios = resena.comentarios || []
  resena.comentarios.push({ id: Date.now().toString(36), autor: estado.usuario?.nombre || 'Tú', texto: t, menciones, fecha: new Date().toISOString(), propio: true })
}

export function registrarBusqueda(q) {
  const t = q.trim()
  if (!t) return
  estado.recientes = [t, ...estado.recientes.filter(x => x.toLowerCase() !== t.toLowerCase())].slice(0, 6)
}

// Devuelve { resena, negocio } con la reseña original (no una copia) para poder editarla
export function misResenas() {
  return estado.negocios.flatMap(n => n.resenas.filter(r => r.propia).map(r => ({ resena: r, negocio: n })))
    .sort((a, b) => b.resena.fecha.localeCompare(a.resena.fecha))
}

export function alternarEnPerfil(resena) {
  resena.enPerfil = resena.enPerfil === false
}

// ---------- Políticas y acuerdos ----------
// Subir POLITICAS_VERSION obliga a volver a aceptar (el ícono vuelve a tintinear).
export const POLITICAS_VERSION = '1'
export const politicasAceptadas = computed(() => estado.usuario?.politicas?.version === POLITICAS_VERSION)
export function aceptarPoliticas() {
  estado.usuario = { ...estado.usuario, politicas: { version: POLITICAS_VERSION, fecha: new Date().toISOString() } }
}

// Límites de mi opinión: cerrar comentarios y/o reacciones (ya no se pueden agregar)
export function alternarComentarios(resena) {
  resena.comentariosCerrados = !resena.comentariosCerrados
}
export function alternarReacciones(resena) {
  resena.reaccionesCerradas = !resena.reaccionesCerradas
}

// ---------- Popup "Calificar" ----------
export const modalCalificar = reactive({ abierto: false, id: '', nuevo: '', crear: false, cat: '', sub: '', editar: '' })
// crear = true: el popup abre con lo escrito ya creado (desde el campo del inicio)
// cat/sub: el popup abre con esa categoría ya elegida; solo falta escribir el nombre
export function abrirCalificar(id = '', nuevo = '', crear = false, cat = '', sub = '', debate = false) {
  Object.assign(modalCalificar, { abierto: true, id: String(id || ''), nuevo: String(nuevo || ''), crear: !!crear, cat: cat || '', sub: sub || '', debate: !!debate, editar: '' })
}
// Editar una opinión propia: abre el mismo popup con la nota, el texto y las fotos ya puestos
export function abrirEditarResena(negocioId, resenaId) {
  Object.assign(modalCalificar, { abierto: true, id: String(negocioId), nuevo: '', crear: false, cat: '', sub: '', debate: false, editar: String(resenaId) })
}
export function actualizarResena(resenaId, { estrellas, texto, fotos = [], enPerfil, menciones = [] }) {
  for (const n of estado.negocios) {
    const r = n.resenas.find(x => x.id === resenaId && x.propia)
    if (!r) continue
    if (estrellas !== null && estrellas !== undefined) r.estrellas = estrellas
    Object.assign(r, { texto, fotos: [...fotos], foto: fotos[0] || '', enPerfil, menciones, editada: new Date().toISOString() })
    return r
  }
  return null
}
export function cerrarCalificar() { modalCalificar.abierto = false }

// ---------- Avisos (toast) ----------
export const aviso = reactive({ texto: '', visible: false })
let t
export function avisar(texto) {
  aviso.texto = texto; aviso.visible = true
  clearTimeout(t); t = setTimeout(() => (aviso.visible = false), 2600)
}
