// Tarjeta "instagrameable" de una opinión (1080×1080, sirve para historias, feed y anuncios en carrusel de Meta).
// Se dibuja en un canvas: lo que se ve en la vista previa es exactamente la imagen que se descarga.
import { ICONOS } from './iconos.js'
import { conPunto } from './texto.js'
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
    cita: conPunto(opinion.texto)
  }
}

// Opiniones largas: en vez de cortar el texto, la tarjeta crece en alto y muestra todo (pedido del CEO)
const LARGA_DESDE = 200

export function dibujarTarjeta(canvas, d) {
  return d.cita.trim().length > LARGA_DESDE ? dibujarLarga(canvas, d) : dibujarCuadrada(canvas, d)
}

async function dibujarLarga(canvas, d) {
  await Promise.all([document.fonts?.load(`700 60px ${FUENTE}`), document.fonts?.load(`600 40px ${FUENTE}`), document.fonts?.load(`400 30px ${FUENTE}`)].filter(Boolean)).catch(() => {})
  const img = await cargarLogo()
  const X = 100, Y = 120, CW = 880, P = X + 64, LH = 60, ANCHO_TEXTO = CW - 128
  const ICON = 112, BODY_TOP = 300

  // Medimos el texto para saber cuánto alto necesita la tarjeta
  canvas.width = L; canvas.height = 1000
  const medir = canvas.getContext('2d')
  medir.font = `400 40px ${FUENTE}`
  const parrafos = d.cita.trim().split(/\n+/)
  const lineasTexto = []
  parrafos.forEach((p, i) => {
    lineasTexto.push(...lineas(medir, p, ANCHO_TEXTO, Infinity))
    if (i < parrafos.length - 1) lineasTexto.push('')
  })
  // Se ven hasta 5 líneas; si hay más, va «Ver más» (el texto completo está en la opinión)
  const MAX_LINEAS = 5
  const truncado = lineasTexto.length > MAX_LINEAS
  const visibles = truncado ? lineasTexto.slice(0, MAX_LINEAS) : lineasTexto
  const ultimaBase = Y + BODY_TOP + 30 + (visibles.length - 1) * LH
  const verMasBase = ultimaBase + LH
  const finCuerpo = truncado ? verMasBase + 20 : ultimaBase + 20
  const finTarjeta = finCuerpo + 40
  const altoTotal = finTarjeta + 170

  canvas.height = altoTotal
  const ctx = canvas.getContext('2d')

  // Fondo lila con luces
  const fondo = ctx.createLinearGradient(0, 0, L, altoTotal)
  fondo.addColorStop(0, '#f7f3ff'); fondo.addColorStop(1, '#e6dafd')
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, L, altoTotal)
  for (const [x, y, r, a] of [[160, 140, 420, .22], [960, altoTotal - 60, 520, .28]]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(118,37,244,${a})`); g.addColorStop(1, 'rgba(118,37,244,0)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, L, altoTotal)
  }

  // Tarjeta blanca
  const altoTarjeta = finTarjeta - Y
  ctx.save(); ctx.shadowColor = 'rgba(75,0,232,.22)'; ctx.shadowBlur = 90; ctx.shadowOffsetY = 30
  redondeado(ctx, X, Y, CW, altoTarjeta, 56); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore()

  // Cabecera: ícono, nombre, tipo y ubicación
  redondeado(ctx, P, Y + 60, ICON, ICON, 30); ctx.fillStyle = C.lila; ctx.fill()
  icono(ctx, d.icono, P + 28, Y + 88, 56, C.violeta)
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  const anchoNombre = X + CW - 64 - (P + 140)
  ctx.fillStyle = C.tinta; ctx.font = `700 46px ${FUENTE}`
  ctx.fillText(recortar(ctx, d.nombre, anchoNombre), P + 140, Y + 108)
  ctx.font = `400 30px ${FUENTE}`; ctx.fillStyle = C.suave
  let tx = P + 140
  ctx.fillText(d.tipo, tx, Y + 152)
  if (d.ubicacion) {
    tx += ctx.measureText(d.tipo).width + 26
    icono(ctx, 'ubicacion', tx, Y + 124, 28, C.violeta)
    ctx.fillText(recortar(ctx, d.ubicacion, X + CW - 64 - tx - 36), tx + 36, Y + 152)
  }

  // Nota: número grande y estrella, en su propia fila
  const nota = Number(d.nota).toFixed(1)
  ctx.textAlign = 'left'; ctx.font = `700 58px ${FUENTE}`; ctx.fillStyle = C.tinta
  ctx.fillText(nota, P, Y + 238)
  const wNota = ctx.measureText(nota).width
  ctx.font = `500 32px ${FUENTE}`; ctx.fillStyle = C.suave
  ctx.fillText('/ 5', P + wNota + 10, Y + 236)
  icono(ctx, 'estrella', P + wNota + 84, Y + 200, 40, C.estrella, true)

  // Separador y texto (sin degradados ni ola: solo texto limpio)
  ctx.fillStyle = C.linea; ctx.fillRect(P, Y + 268, CW - 128, 3)
  ctx.font = `400 40px ${FUENTE}`; ctx.fillStyle = C.tinta; ctx.textAlign = 'left'
  visibles.forEach((l, i) => ctx.fillText(l, P, Y + BODY_TOP + 30 + i * LH))

  // «Ver más» con su chevron, si el texto se corta
  if (truncado) {
    ctx.font = `600 34px ${FUENTE}`; ctx.fillStyle = C.violeta
    ctx.fillText('Ver más', P, verMasBase)
    const fin = P + ctx.measureText('Ver más').width + 12
    ctx.save(); ctx.strokeStyle = C.violeta; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(fin, verMasBase - 12); ctx.lineTo(fin + 9, verMasBase - 3); ctx.lineTo(fin + 18, verMasBase - 12); ctx.stroke(); ctx.restore()
  }

  // Logo de Opinea con la pastilla ".app" debajo de la tarjeta
  const yLogo = finTarjeta + 46, altoLogo = 60
  ctx.font = `600 34px ${FUENTE}`
  const anchoApp = ctx.measureText('.app').width + 40
  let wLogo = 0
  if (img) wLogo = img.width / img.height * altoLogo
  const total = wLogo + 16 + anchoApp
  const xLogo = L / 2 - total / 2
  if (img) ctx.drawImage(img, xLogo, yLogo, wLogo, altoLogo)
  const xApp = xLogo + wLogo + 16
  redondeado(ctx, xApp, yLogo + 4, anchoApp, altoLogo - 8, (altoLogo - 8) / 2)
  ctx.fillStyle = '#fff'; ctx.fill()
  ctx.fillStyle = C.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('.app', xApp + anchoApp / 2, yLogo + altoLogo / 2 + 1)
  ctx.textBaseline = 'alphabetic'
  return canvas
}

async function dibujarCuadrada(canvas, d) {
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
  // Ola sutil: lila claro (antes era morada y muy marcada)
  ola.addColorStop(0, '#efe9ff'); ola.addColorStop(1, '#d9c9fb')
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
  // Si el texto no cabe en 3 líneas, la última termina en «Ver más» (morado), como en la referencia
  ctx.font = `600 44px ${FUENTE}`; ctx.fillStyle = C.tinta; ctx.textAlign = 'center'
  const citaTxt = `“${d.cita.trim()}”`
  const completas = lineas(ctx, citaTxt, W - 170, Infinity)
  const ls = lineas(ctx, citaTxt, W - 170, 3)
  const hayMas = completas.length > 3
  if (hayMas) ls[2] = ls[2].replace(/…$/, '')
  const alto = 58, y0 = Y + 490 + (3 - ls.length) * alto / 2
  ls.forEach((l, i) => {
    const y = y0 + i * alto
    if (hayMas && i === ls.length - 1) {
      ctx.font = `600 44px ${FUENTE}`; const wL = ctx.measureText(l).width
      ctx.font = `700 38px ${FUENTE}`; const wM = ctx.measureText(' Ver más').width
      const x0 = L / 2 - (wL + wM) / 2
      ctx.textAlign = 'left'
      ctx.font = `600 44px ${FUENTE}`; ctx.fillStyle = C.tinta; ctx.fillText(l, x0, y)
      ctx.font = `700 38px ${FUENTE}`; ctx.fillStyle = C.violeta; ctx.fillText(' Ver más', x0 + wL, y)
      ctx.textAlign = 'center'
    } else {
      ctx.font = `600 44px ${FUENTE}`; ctx.fillStyle = C.tinta; ctx.fillText(l, L / 2, y)
    }
  })

  // Pie: logo y llamado
  if (img) { const h = 52, w = img.width / img.height * h; ctx.drawImage(img, L / 2 - w / 2, Y + H + 62, w, h) }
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
