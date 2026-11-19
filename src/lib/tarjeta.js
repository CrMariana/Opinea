// Tarjeta "instagrameable" de una opinión (1080×1080, sirve para historias, feed y anuncios en carrusel de Meta).
// Se dibuja en un canvas: lo que se ve en la vista previa es exactamente la imagen que se descarga.
import { ICONOS } from './iconos.js'
import { categoriaPorId, subcategoria } from '../data/categorias.js'

const L = 1080
const C = { violeta: '#6114f0', violeta2: '#4b00e8', lila: '#f4effe', lila2: '#e9defd', tinta: '#080811', suave: '#6b6b7d', linea: '#ece8f6', estrella: '#f5a524', estrellaFondo: '#fff4dc' }
const FUENTE = "'Outfit', system-ui, sans-serif"
export const DOMINIO = 'opinea.netlify.app' // cambiar cuando tengan dominio propio

function redondeado(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}
function icono(ctx, nombre, x, y, tam, color, relleno = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(tam / 24, tam / 24)
  const p = new Path2D(ICONOS[nombre] || ICONOS.estrella)
  ctx.lineWidth = 1.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  if (relleno) { ctx.fillStyle = color; ctx.fill(p) } else { ctx.strokeStyle = color; ctx.stroke(p) }
  ctx.restore()
}
// Corta el texto en líneas que entren en `ancho`; si no alcanzan `max` líneas, termina en "…"
function lineas(ctx, texto, ancho, max) {
  const palabras = texto.split(/\s+/), out = []
  let linea = ''
  for (const w of palabras) {
    const prueba = linea ? linea + ' ' + w : w
    if (ctx.measureText(prueba).width <= ancho) linea = prueba
    else { out.push(linea); linea = w }
  }
  if (linea) out.push(linea)
  if (out.length > max) {
    const recorte = out.slice(0, max)
    let ult = recorte[max - 1]
    while (ctx.measureText(ult + '…').width > ancho && ult.includes(' ')) ult = ult.slice(0, ult.lastIndexOf(' '))
    recorte[max - 1] = ult.replace(/[.,;:!?]$/, '') + '…'
    return recorte
  }
  return out
}
function recortar(ctx, t, ancho) {
  if (ctx.measureText(t).width <= ancho) return t
  while (t.length > 1 && ctx.measureText(t + '…').width > ancho) t = t.slice(0, -1)
  return t + '…'
}
let logo
const cargarLogo = () => logo || (logo = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/logo.svg' }))

/** Datos que se muestran: { nombre, tipo, ubicacion, icono, nota, cita } */
export function datosTarjeta(opinion, negocio) {
  const cat = categoriaPorId[negocio.categoria]
  const sub = subcategoria(negocio.categoria, negocio.sub)
  return {
    nombre: negocio.nombre,
    tipo: negocio.tipo === 'lugar' ? (sub?.nombre || cat.nombre) : cat.nombre,
    ubicacion: negocio.tipo === 'lugar' ? `${negocio.ciudad}, Perú` : '',
    icono: cat.icono,
    nota: opinion.estrellas,
    cita: opinion.texto
  }
}

export async function dibujarTarjeta(canvas, d) {
  await Promise.all([document.fonts?.load(`700 60px ${FUENTE}`), document.fonts?.load(`600 40px ${FUENTE}`), document.fonts?.load(`400 30px ${FUENTE}`)].filter(Boolean)).catch(() => {})
  const img = await cargarLogo()
  canvas.width = L; canvas.height = L
  const ctx = canvas.getContext('2d')

  // Fondo lila con dos manchas de luz
  const fondo = ctx.createLinearGradient(0, 0, L, L)
  fondo.addColorStop(0, '#f7f3ff'); fondo.addColorStop(1, '#e6dafd')
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, L, L)
  for (const [x, y, r, a] of [[160, 140, 420, .22], [960, 980, 520, .28]]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(118,37,244,${a})`); g.addColorStop(1, 'rgba(118,37,244,0)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, L, L)
  }

  // Tarjeta blanca con sombra
  const X = 100, Y = 150, W = 880, H = 720, R = 56
  ctx.save(); ctx.shadowColor = 'rgba(75,0,232,.22)'; ctx.shadowBlur = 90; ctx.shadowOffsetY = 30
  redondeado(ctx, X, Y, W, H, R); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore()

  // Ola violeta al pie de la tarjeta
  ctx.save(); redondeado(ctx, X, Y, W, H, R); ctx.clip()
  const ola = ctx.createLinearGradient(X, 0, X + W, 0)
  ola.addColorStop(0, '#9b6bfa'); ola.addColorStop(1, C.violeta2)
  ctx.beginPath(); ctx.moveTo(X, Y + H - 44)
  ctx.bezierCurveTo(X + 260, Y + H - 100, X + 540, Y + H + 24, X + W, Y + H - 84)
  ctx.lineTo(X + W, Y + H); ctx.lineTo(X, Y + H); ctx.closePath()
  ctx.globalAlpha = .9; ctx.fillStyle = ola; ctx.fill(); ctx.restore()

  // Cabecera: ícono, nombre, tipo y ubicación
  const P = X + 64
  redondeado(ctx, P, Y + 60, 112, 112, 30); ctx.fillStyle = C.lila; ctx.fill()
  icono(ctx, d.icono, P + 28, Y + 88, 56, C.violeta)
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'
  ctx.fillStyle = C.tinta; ctx.font = `700 50px ${FUENTE}`
  ctx.fillText(recortar(ctx, d.nombre, W - 64 * 2 - 140), P + 140, Y + 108)
  ctx.font = `400 32px ${FUENTE}`; ctx.fillStyle = C.suave
  let tx = P + 140
  ctx.fillText(d.tipo, tx, Y + 156)
  if (d.ubicacion) {
    tx += ctx.measureText(d.tipo).width + 30
    icono(ctx, 'ubicacion', tx, Y + 128, 30, C.violeta)
    ctx.fillText(recortar(ctx, d.ubicacion, X + W - 64 - tx - 40), tx + 38, Y + 156)
  }
  ctx.fillStyle = C.linea; ctx.fillRect(P, Y + 214, W - 128, 3)

  // Nota grande: "4.0 /5 ★"
  const nota = Number(d.nota).toFixed(1)
  ctx.font = `700 150px ${FUENTE}`; const wN = ctx.measureText(nota).width
  ctx.font = `500 56px ${FUENTE}`; const wD = ctx.measureText('/5').width
  const wE = 100, gap = 20, total = wN + 12 + wD + gap + wE
  let x = L / 2 - total / 2; const base = Y + 400
  ctx.fillStyle = C.tinta; ctx.font = `700 150px ${FUENTE}`; ctx.fillText(nota, x, base)
  x += wN + 12; ctx.fillStyle = C.suave; ctx.font = `500 56px ${FUENTE}`; ctx.fillText('/5', x, base)
  x += wD + gap
  redondeado(ctx, x, base - 92, wE, wE, 26); ctx.fillStyle = C.estrellaFondo; ctx.fill()
  icono(ctx, 'estrella', x + 16, base - 76, 68, C.estrella, true)

  // La opinión entre comillas (máximo 4 líneas)
  ctx.font = `600 44px ${FUENTE}`; ctx.fillStyle = C.tinta; ctx.textAlign = 'center'
  const ls = lineas(ctx, `“${d.cita.trim()}”`, W - 170, 3)
  const alto = 58, y0 = Y + 490 + (3 - ls.length) * alto / 2
  ls.forEach((l, i) => ctx.fillText(l, L / 2, y0 + i * alto))

  // Pie: logo y llamado
  if (img) { const h = 52, w = img.width / img.height * h; ctx.drawImage(img, L / 2 - w / 2, Y + H + 62, w, h) }
  ctx.textAlign = 'center'; ctx.font = `500 30px ${FUENTE}`; ctx.fillStyle = '#4a3b7a'
  ctx.fillText(`Tu opinión ayuda a otros · ${DOMINIO}`, L / 2, Y + H + 160)
  return canvas
}

export async function tarjetaComoArchivo(d) {
  const canvas = await dibujarTarjeta(document.createElement('canvas'), d)
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'))
  const nombre = `opinea-${d.nombre.toLowerCase().normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '')}.png`
  return { blob, nombre, url: URL.createObjectURL(blob) }
}
export function descargar({ url, nombre }) {
  const a = document.createElement('a'); a.href = url; a.download = nombre; a.click()
}
