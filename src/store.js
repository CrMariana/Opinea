// Estado global de Opinea.
// Hoy guarda en el navegador (localStorage); todas las lecturas/escrituras pasan por
// estas funciones para poder cambiarlas por un backend (Supabase/Firebase) sin tocar las vistas.
import { reactive, computed, watch } from 'vue'
import { negociosIniciales } from './data/negocios.js'
import { categoriaPorId, CIUDADES } from './data/categorias.js'

const CLAVE = 'opinea_v2'
const VERSION_DATOS = 1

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

function cargar() {
  try {
    const raw = JSON.parse(localStorage.getItem(CLAVE) || 'null')
    if (raw && raw.version === VERSION_DATOS) return raw
  } catch { /* almacenamiento bloqueado o corrupto */ }
  return null
}

const guardado = cargar()
const iniciales = negociosIniciales(cat => categoriaPorId[cat]?.aspectos || [])

export const estado = reactive({
  version: VERSION_DATOS,
  negocios: guardado?.negocios || iniciales.map(n => ({ ...n, coords: semillaCoords(n) })),
  usuario: guardado?.usuario || null,               // { nombre, ciudad, foto }
  siguiendo: guardado?.siguiendo || [],              // ids de negocios
  meGusta: guardado?.meGusta || [],                  // ids de reseñas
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
export function resumen(n) {
  const base = n.historico.reduce((a, b) => a + b, 0)
  const extra = n.resenas.filter(r => r.propia)
  const conteo = [...n.historico]
  extra.forEach(r => conteo[r.estrellas - 1]++)
  const total = base + extra.length
  const suma = conteo.reduce((s, c, i) => s + c * (i + 1), 0)
  return { total, promedio: total ? suma / total : 0, conteo }
}

export function distanciaKm(n) {
  if (!estado.ubicacion || !n.coords) return null
  const [la1, lo1] = [estado.ubicacion.lat, estado.ubicacion.lng]
  const [la2, lo2] = n.coords
  const R = 6371, rad = x => x * Math.PI / 180
  const a = Math.sin(rad(la2 - la1) / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(rad(lo2 - lo1) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

export const ciudadActual = computed(() => estado.ubicacion?.ciudad || estado.ciudadPreferida || '')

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

// ---------- Acciones ----------
export const negocioPorId = id => estado.negocios.find(n => n.id === id)

export function agregarResena(negocioId, { estrellas, texto, aspectos, foto, enPerfil = true }) {
  const n = negocioPorId(negocioId)
  if (!n) return null
  const r = {
    id: `${negocioId}-u${Date.now()}`,
    autor: estado.usuario?.nombre || 'Tú',
    color: '#6114f0',
    estrellas, texto, aspectos, foto: foto || null,
    fecha: new Date().toISOString(), likes: 0, propia: true,
    enPerfil // si es false, no se lista en el perfil público (sigue visible en la página del negocio)
  }
  n.resenas.unshift(r)
  return r
}

export function crearNegocio({ nombre, categoria, sub, ciudad, distrito }) {
  const id = 'n' + Date.now().toString(36)
  const cat = categoriaPorId[categoria]
  const n = {
    id, nombre: nombre.trim(), categoria, sub, ciudad, distrito: distrito || '', precio: 2, atributos: [],
    foto: cat.fotos[0], descripcion: `Página creada por la comunidad de Opinea.`, verificado: false,
    historico: [0, 0, 0, 0, 0], resenas: [], seguidores: 0, creadoPorMi: true
  }
  n.coords = semillaCoords(n)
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

// ---------- Popup "Calificar" ----------
export const modalCalificar = reactive({ abierto: false, id: '', nuevo: '' })
export function abrirCalificar(id = '', nuevo = '') {
  Object.assign(modalCalificar, { abierto: true, id: String(id || ''), nuevo: String(nuevo || '') })
}
export function cerrarCalificar() { modalCalificar.abierto = false }

// ---------- Avisos (toast) ----------
export const aviso = reactive({ texto: '', visible: false })
let t
export function avisar(texto) {
  aviso.texto = texto; aviso.visible = true
  clearTimeout(t); t = setTimeout(() => (aviso.visible = false), 2600)
}
