// Estado global de Opinea.
// Hoy guarda en el navegador (localStorage); todas las lecturas/escrituras pasan por
// estas funciones para poder cambiarlas por un backend (Supabase/Firebase) sin tocar las vistas.
import { reactive, computed, watch } from 'vue'
import { negociosIniciales } from './data/negocios.js'
import { categoriaPorId, CIUDADES } from './data/categorias.js'
import { DEPARTAMENTOS } from './data/ubicaciones.js'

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

const iniciales = negociosIniciales(cat => categoriaPorId[cat]?.aspectos || [])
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
  meGusta: guardado?.meGusta || [],                  // ids de reseñas marcadas como útiles (⭐)
  guardados: guardado?.guardados || guardado?.listas || [], // ids de opiniones que guardé (privado; p. ej. recomendaciones para un viaje)
  compartidos: guardado?.compartidos || [],          // ids de opiniones de otras personas que compartí en mi perfil (públicas)
  recientes: guardado?.recientes || [],              // búsquedas recientes
  ubicacion: guardado?.ubicacion || null,            // { lat, lng, ciudad, precisa }
  permisoUbicacion: guardado?.permisoUbicacion || 'pendiente', // pendiente | concedido | denegado | despues
  ciudadPreferida: guardado?.ciudadPreferida || '',
  mostrarEnPerfilPorDefecto: guardado?.mostrarEnPerfilPorDefecto ?? true // preferencia para nuevas opiniones
})

watch(estado, val => {
  try { localStorage.setItem(CLAVE, JSON.stringify(val)) } catch { /* sin espacio o modo privado */ }
}, { deep: true })

// ---------- Cálculos ----------
// Nota de un lugar o tema: UNA PERSONA = UN VOTO.
// Si alguien opinó varias veces del mismo lugar (aunque sean 10 000 veces), se promedian sus notas y eso cuenta
// como una sola opinión: no sube el conteo, ni el promedio, ni el puesto en Tendencias o en el buscador.
// `total` = personas distintas que opinaron; `opiniones` = todas las publicadas; `conteo` reparte los votos de 1 a 5.
export const personaDe = r => r.propia ? 'yo' : 'de:' + r.autor // «de:» evita confundir a alguien llamado «yo» conmigo
export function resumen(n) {
  const resenas = n.resenas || []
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
export function pedirUbicacion() {
  return new Promise(resolve => {
    if (!('geolocation' in navigator)) { estado.permisoUbicacion = 'denegado'; return resolve(false) }
    navigator.geolocation.getCurrentPosition(
      p => {
        const { latitude: lat, longitude: lng } = p.coords
        estado.ubicacion = { lat, lng, ciudad: ciudadMasCercana(lat, lng), precisa: true }
        estado.permisoUbicacion = 'concedido'
        resolve(true)
      },
      () => { estado.permisoUbicacion = 'denegado'; resolve(false) },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 }
    )
  })
}

export function elegirCiudad(ciudad) {
  estado.ciudadPreferida = ciudad
  const [lat, lng] = COORDS[ciudad] || COORDS.Lima
  estado.ubicacion = { lat, lng, ciudad, precisa: false }
}

// Elegida en el selector (país → departamento → distrito). `ciudad` filtra; `etiqueta` es lo que se muestra
export function elegirUbicacion({ ciudad = '', etiqueta = '', distrito = '' }) {
  estado.ciudadPreferida = ciudad
  const coords = COORDS[ciudad] || null
  estado.ubicacion = { lat: coords ? coords[0] : null, lng: coords ? coords[1] : null, ciudad, distrito, etiqueta: etiqueta || ciudad, precisa: false }
}
// Distrito elegido en el selector (p. ej. «Miraflores»); vacío si eligió todo el departamento
export const distritoActual = computed(() => estado.ubicacion?.distrito || '')
export const etiquetaUbicacion = computed(() => estado.ubicacion?.etiqueta || ciudadActual.value)

// ---------- Acciones ----------
export const negocioPorId = id => estado.negocios.find(n => n.id === id)

export function agregarResena(negocioId, { estrellas, texto, aspectos, foto, fotos = [], enPerfil = true, menciones = [] }) {
  const n = negocioPorId(negocioId)
  if (!n) return null
  const r = {
    id: `${negocioId}-u${Date.now()}`,
    autor: estado.usuario?.nombre || 'Tú',
    color: '#6114f0',
    estrellas, texto, aspectos, foto: foto || null, fotos: fotos.length ? fotos : (foto ? [foto] : []), menciones,
    fecha: new Date().toISOString(), likes: 0, propia: true, comentarios: [], guardados: 0,
    enPerfil // si es false, no se lista en el perfil público (sigue visible en la página del negocio)
  }
  n.resenas.unshift(r)
  return r
}

export function crearNegocio({ nombre, categoria, sub, ciudad, distrito }) {
  const id = 'n' + Date.now().toString(36)
  const cat = categoriaPorId[categoria]
  const esLugar = cat.tipo === 'lugar'
  const n = {
    id, tipo: cat.tipo, nombre: nombre.trim(), categoria, sub, ciudad: ciudad || '', distrito: esLugar ? distrito || '' : '',
    precio: esLugar ? 2 : 0, atributos: [], foto: cat.fotos[0] || '', descripcion: 'Creado por la comunidad de Opinea.', verificado: false,
    historico: [0, 0, 0, 0, 0], resenas: [], seguidores: 0, creadoPorMi: true
  }
  n.coords = esLugar ? semillaCoords(n) : null
  estado.negocios.push(n)
  return n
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
export const modalCalificar = reactive({ abierto: false, id: '', nuevo: '', crear: false, cat: '', sub: '' })
// crear = true: el popup abre con lo escrito ya creado (desde el campo del inicio)
// cat/sub: el popup abre con esa categoría ya elegida; solo falta escribir el nombre
export function abrirCalificar(id = '', nuevo = '', crear = false, cat = '', sub = '') {
  Object.assign(modalCalificar, { abierto: true, id: String(id || ''), nuevo: String(nuevo || ''), crear: !!crear, cat: cat || '', sub: sub || '' })
}
export function cerrarCalificar() { modalCalificar.abierto = false }

// ---------- Avisos (toast) ----------
export const aviso = reactive({ texto: '', visible: false })
let t
export function avisar(texto) {
  aviso.texto = texto; aviso.visible = true
  clearTimeout(t); t = setTimeout(() => (aviso.visible = false), 2600)
}
