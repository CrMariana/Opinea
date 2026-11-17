// Motor de búsqueda de Opinea.
// Entiende la intención: "hotel" => rubro Hospedaje completo (hoteles, hostales, resorts, lodges...),
// detecta ciudad ("hotel cusco"), características ("con piscina") y tolera errores de tipeo ("otel").
import { CATEGORIAS, CIUDADES, ATRIBUTOS, categoriaPorId } from '../data/categorias.js'

export const normalizar = s => String(s || '')
  .toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9&\s]/g, ' ').replace(/\s+/g, ' ').trim()

const VACIAS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'en', 'con', 'y', 'un', 'una', 'para', 'por', 'cerca', 'mejor', 'mejores', 'buen', 'buena', 'buenos', 'buenas', 'barato', 'barata', 'economico', 'top', 'que', 'tenga', 'al', 'a'])

// Palabras que activan filtros de características
const SINONIMOS_ATRIBUTO = {
  piscina: ['piscina', 'pileta', 'alberca'], wifi: ['wifi', 'internet'], desayuno: ['desayuno'],
  estacionamiento: ['estacionamiento', 'cochera', 'parqueo'], mascotas: ['pet', 'mascotas', 'petfriendly', 'perro'],
  vista: ['vista al mar', 'frente al mar', 'playa', 'vista'], delivery: ['delivery', 'domicilio'],
  '24h': ['24h', '24 horas', 'veinticuatro'], vegano: ['vegano', 'vegana', 'veganas'], ninos: ['ninos', 'familia', 'familiar'],
  spa: ['spa'], terraza: ['terraza'], aire: ['aire acondicionado'], accesible: ['accesible', 'silla de ruedas']
}

export function levenshtein(a, b) {
  if (a === b) return 0
  const m = a.length, n = b.length
  if (!m || !n) return m || n
  let prev = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    const cur = [i]
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[n]
}
const parecido = (a, b) => 1 - levenshtein(a, b) / Math.max(a.length, b.length)

// Coincidencia de una palabra/frase de la consulta contra una lista de términos
function puntaje(consulta, tokens, terminos) {
  let mejor = 0
  for (const t of terminos) {
    if (t.includes(' ')) { if (consulta.includes(t)) mejor = Math.max(mejor, 1) ; continue }
    for (const tok of tokens) {
      if (tok === t) mejor = Math.max(mejor, 1)
      else if (tok.length >= 4 && (t.startsWith(tok) || tok.startsWith(t))) mejor = Math.max(mejor, 0.9)
      else if (tok.length >= 4 && t.length >= 4 && parecido(tok, t) >= 0.75) mejor = Math.max(mejor, 0.8)
    }
  }
  return mejor
}

export function analizar(q) {
  const consulta = normalizar(q)
  const tokens = consulta.split(' ').filter(t => t && !VACIAS.has(t))
  // Rubro y subcategoría
  let categoria = null, sub = null, mejorCat = 0
  for (const c of CATEGORIAS) {
    const p = puntaje(consulta, tokens, [normalizar(c.nombre), ...c.palabras.map(normalizar)])
    if (p > mejorCat) { mejorCat = p; categoria = c }
  }
  if (mejorCat < 0.8) categoria = null
  if (categoria) {
    let mejorSub = 0
    for (const s of categoria.subcategorias) {
      const p = puntaje(consulta, tokens, [normalizar(s.nombre), ...s.palabras.map(normalizar)])
      if (p > mejorSub) { mejorSub = p; sub = s }
    }
    // "hotel" coincide con Hoteles y con el rubro: si la palabra es genérica del rubro, mostramos todo el rubro
    const generico = ['hotel', 'hoteles', 'hospedaje', 'alojamiento', 'restaurante', 'restaurantes', 'comida', 'tienda', 'tiendas', 'salud', 'servicios', 'turismo', 'mascotas', 'belleza', 'cafe', 'bar']
    if (mejorSub < 1 || tokens.some(t => generico.includes(t))) sub = null
  }
  // Ciudad
  const ciudad = CIUDADES.find(c => tokens.includes(normalizar(c)) || consulta.includes(normalizar(c))) || null
  // Características
  const atributos = Object.entries(SINONIMOS_ATRIBUTO)
    .filter(([, ws]) => ws.some(w => w.includes(' ') ? consulta.includes(w) : tokens.includes(w)))
    .map(([k]) => k)
  // Palabras libres (lo que no es rubro, ciudad ni característica) para buscar por nombre
  const usadas = new Set([
    ...(categoria ? [normalizar(categoria.nombre), ...categoria.palabras.map(normalizar)] : []),
    ...(ciudad ? [normalizar(ciudad)] : []),
    ...Object.values(SINONIMOS_ATRIBUTO).flat()
  ])
  const libres = tokens.filter(t => ![...usadas].some(u => u === t || (t.length >= 4 && parecido(t, u) >= 0.75)))
  return { consulta, tokens, categoria, sub, ciudad, atributos, libres }
}

export function buscar(negocios, q, { resumen, distancia } = {}) {
  const a = analizar(q)
  const resultados = []
  for (const n of negocios) {
    if (a.categoria && n.categoria !== a.categoria.id) continue
    if (a.ciudad && n.ciudad !== a.ciudad) continue
    if (a.atributos.length && !a.atributos.every(x => n.atributos.includes(x))) continue
    let s = a.categoria ? 50 : 0
    if (a.sub && n.sub === a.sub.id) s += 30
    const nombre = normalizar(n.nombre)
    const texto = normalizar(`${n.descripcion} ${n.distrito} ${n.ciudad} ${categoriaPorId[n.categoria].nombre} ${categoriaPorId[n.categoria].subcategorias.find(x => x.id === n.sub)?.nombre || ''}`)
    if (a.libres.length) {
      let p = 0
      for (const t of a.libres) {
        if (nombre.startsWith(t)) p += 40
        else if (nombre.includes(t)) p += 28
        else if (texto.includes(t)) p += 12
        else if (nombre.split(' ').some(w => w.length >= 4 && parecido(w, t) >= 0.75)) p += 20
        else if (n.resenas.some(r => normalizar(r.texto).includes(t))) p += 6
      }
      if (!p && !a.categoria) continue
      s += p
    }
    if (!a.categoria && !a.libres.length && !a.ciudad && !a.atributos.length && a.consulta) continue
    const r = resumen ? resumen(n) : null
    if (r) s += r.promedio * 4 + Math.log10(r.total + 1) * 3
    resultados.push({ negocio: n, score: s, distancia: distancia ? distancia(n) : null })
  }
  // Sin encasillar: si el nombre de algo coincide con una palabra buscada, también aparece
  // (ej. "ceviche" muestra el tema "El ceviche" además de las cevicherías)
  if (a.categoria) {
    const ya = new Set(resultados.map(x => x.negocio.id))
    const palabras = a.tokens.filter(t => t.length >= 4)
    for (const n of negocios) {
      if (ya.has(n.id)) continue
      const nombre = normalizar(n.nombre).split(' ')
      if (palabras.some(t => nombre.some(w => w === t || (w.length >= 5 && w.startsWith(t))))) {
        const r = resumen ? resumen(n) : null
        resultados.push({ negocio: n, score: 70 + (r ? r.promedio * 4 : 0), distancia: distancia ? distancia(n) : null })
      }
    }
  }
  resultados.sort((x, y) => y.score - x.score)
  return { analisis: a, resultados, sugerencia: resultados.length ? null : quisisteDecir(a.consulta) }
}

export function quisisteDecir(consulta) {
  if (!consulta) return null
  let mejor = null, d = 0
  for (const c of CATEGORIAS) for (const w of [c.nombre, ...c.palabras]) {
    const p = parecido(normalizar(w), consulta)
    if (p > d) { d = p; mejor = w }
  }
  return d >= 0.5 ? mejor : null
}

// Sugerencias mientras se escribe (agrupadas)
export function sugerir(negocios, q, recientes = []) {
  const consulta = normalizar(q)
  if (!consulta) return { recientes, rubros: CATEGORIAS.slice(0, 6).map(c => ({ categoria: c })), negocios: [] }
  const a = analizar(q)
  const rubros = []
  if (a.categoria) {
    rubros.push({ categoria: a.categoria, ciudad: a.ciudad })
    a.categoria.subcategorias.slice(0, 4).forEach(s => rubros.push({ categoria: a.categoria, sub: s, ciudad: a.ciudad }))
  } else {
    CATEGORIAS.filter(c => normalizar(c.nombre).includes(consulta) || c.palabras.some(w => normalizar(w).startsWith(consulta)))
      .slice(0, 4).forEach(c => rubros.push({ categoria: c }))
  }
  const neg = negocios.filter(n => normalizar(n.nombre).includes(consulta) || (a.libres.length && a.libres.every(t => normalizar(n.nombre).includes(t))))
    .slice(0, 5)
  return { recientes: [], rubros, negocios: neg }
}

export { ATRIBUTOS }
