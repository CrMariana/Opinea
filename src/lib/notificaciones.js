// Notificaciones (simulación hasta que exista el servidor).
// - Por defecto, sin activar nada: cuando avalan o responden una de tus opiniones.
// - Opcionales, desde el menú ⋯: las de una persona (cuando publica) y las de una página (opiniones nuevas).
// Todo se guarda en el navegador; los avisos «de ejemplo» llegan unos segundos después para ver cómo se verían.
import { computed } from 'vue'
import { estado, negocioPorId, usuarioDe, avisar } from '../store.js'

const ahora = () => new Date().toISOString()
const hace = min => new Date(Date.now() - min * 6e4).toISOString()
const corto = (t, n = 70) => { const s = (t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s }

// Sin perfil (visitante) la bandeja está vacía: los avisos de ejemplo son solo para quien ya tiene cuenta
export const notis = computed(() => estado.usuario ? (estado.notis || []) : [])
export const notisSinLeer = computed(() => notis.value.filter(n => !n.leida).length)

// tipo: aval | respuesta | pagina | persona
export function notificar({ tipo, quien = '', texto, detalle = '', enlace = '', fecha = ahora() }) {
  if (!estado.notis) estado.notis = []
  estado.notis.unshift({ id: 'nt' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), tipo, quien, texto, detalle, enlace, fecha, leida: false })
  estado.notis.splice(40)
}
export function marcarLeidas() { (estado.notis || []).forEach(n => { n.leida = true }) }
export function abrirNoti(n) { n.leida = true }

// Activar / desactivar las de una página (menú ⋯ de la página)
export const notisPaginaActivas = id => (estado.notisPaginas || []).includes(id)
export function alternarNotisPagina(n) {
  if (!estado.notisPaginas) estado.notisPaginas = []
  const i = estado.notisPaginas.indexOf(n.id)
  if (i >= 0) { estado.notisPaginas.splice(i, 1); avisar('Notificaciones desactivadas'); return false }
  estado.notisPaginas.push(n.id)
  avisar(`Te avisaremos cuando haya opiniones nuevas en ${n.nombre}`)
  // Simulación: llega una opinión «nueva» de otra persona
  const r = (n.resenas || []).find(x => !x.propia && x.texto)
  setTimeout(() => {
    if (!notisPaginaActivas(n.id)) return
    notificar({ tipo: 'pagina', quien: r?.autor || 'Alguien', texto: `opinó en ${n.nombre}`, detalle: r ? corto(r.texto) : '', enlace: `/negocio/${n.id}` })
  }, 6000)
  return true
}

// Activar / desactivar las de una persona (menú ⋯ de su perfil)
export const notisPersonaActivas = u => (estado.notisPersonas || []).includes(u)
export function alternarNotisPersona(usuario, nombre) {
  if (!estado.notisPersonas) estado.notisPersonas = []
  const i = estado.notisPersonas.indexOf(usuario)
  if (i >= 0) { estado.notisPersonas.splice(i, 1); avisar('Notificaciones desactivadas'); return false }
  estado.notisPersonas.push(usuario)
  avisar(`Te avisaremos cuando ${nombre.split(' ')[0]} publique una opinión`)
  // Simulación: esa persona «publica»
  let ej = null
  for (const n of estado.negocios) { const r = n.resenas.find(x => !x.propia && usuarioDe(x) === usuario && x.texto); if (r) { ej = { n, r }; break } }
  setTimeout(() => {
    if (!notisPersonaActivas(usuario) || !ej) return
    notificar({ tipo: 'persona', quien: nombre, texto: `publicó una opinión sobre ${ej.n.nombre}`, detalle: corto(ej.r.texto), enlace: `/negocio/${ej.n.id}#op-${ej.r.id}` })
  }, 6000)
  return true
}

// Al publicar una opinión: aval y respuesta «de ejemplo» (estas llegan siempre, sin activar nada)
const NOMBRES = ['Daniela Flores', 'Bruno Navarro', 'Camila Huamán', 'Lucía Ramos', 'Diego Paredes']
const RESPUESTAS = ['¿Fuiste de noche o de día?', 'Totalmente de acuerdo, yo también lo recomiendo.', 'Gracias por el dato, lo voy a probar.']
export function simularReacciones(negocioId, r) {
  const n = negocioPorId(negocioId)
  if (!n || !r) return
  const a = NOMBRES[Math.floor(Math.random() * NOMBRES.length)], b = NOMBRES.find(x => x !== a)
  setTimeout(() => notificar({ tipo: 'aval', quien: a, texto: `avaló tu opinión sobre ${n.nombre}`, enlace: `/negocio/${n.id}#op-${r.id}` }), 8000)
  setTimeout(() => notificar({ tipo: 'respuesta', quien: b, texto: `respondió tu opinión sobre ${n.nombre}`, detalle: RESPUESTAS[Math.floor(Math.random() * RESPUESTAS.length)], enlace: `/negocio/${n.id}#op-${r.id}` }), 16000)
}

// Primera vez: unos avisos de ejemplo para ver cómo se ve el panel
export function sembrarEjemplos() {
  if (estado.notisDemo) return
  estado.notisDemo = true
  const p = negocioPorId('r1'), d = negocioPorId('t27'), k = negocioPorId('k1')
  if (p) notificar({ tipo: 'aval', quien: 'Daniela Flores', texto: `y 11 personas más avalaron tu opinión sobre ${p.nombre}`, enlace: `/negocio/${p.id}`, fecha: hace(4) })
  if (k) notificar({ tipo: 'respuesta', quien: 'Bruno Navarro', texto: `respondió en ${k.nombre}`, detalle: 'Les recomiendo Barra Pisco & Co., buen ambiente y tragos ricos.', enlace: `/negocio/${k.id}`, fecha: hace(38) })
  if (d) notificar({ tipo: 'pagina', quien: 'Camila Huamán', texto: `votó en ${d.nombre}`, detalle: 'Ceviche, siempre.', enlace: `/negocio/${d.id}`, fecha: hace(180) })
  if (p) notificar({ tipo: 'persona', quien: 'Lucía Ramos', texto: `publicó una opinión sobre ${p.nombre}`, detalle: 'La leche de tigre es otro nivel.', enlace: `/negocio/${p.id}`, fecha: hace(60 * 26) })
  ;(estado.notis || []).forEach((x, i) => { if (i > 1) x.leida = true })
}
