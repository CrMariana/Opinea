// Sugerencias del buscador (inicio y barra superior): la misma lógica en los dos lugares.
// - Sin «@»: categorías y páginas en una sola lista, por relevancia (primero lo que empieza con lo escrito,
//   luego lo más opinado), respetando la ubicación elegida (lo Online vale para todo el Perú).
// - Con «@»: solo personas.
import { computed } from 'vue'
import { TENDENCIAS } from '../data/tendencias.js'
import { estado, resumen, negocioPorId, ciudadActual, distritoActual, provinciaActual, departamentoActual, personas, aUsuario, esVS } from '../store.js'
import { DEPARTAMENTOS, provinciaDe } from '../data/ubicaciones.js'
import { categoriaPorId, CATEGORIAS } from '../data/categorias.js'
import { normalizar } from './buscar.js'

export const porOpiniones = (a, b) => resumen(b).total - resumen(a).total
// Coincide si alguna palabra empieza con lo escrito
export const empiezaPalabra = (texto, t) => (' ' + normalizar(texto).replace(/[^a-z0-9ñ]+/g, ' ')).includes(' ' + t)

// Lugares y temas cuyo nombre (o ciudad / distrito) coincide, sin filtrar por ubicación
export function paginasPorNombre(texto) {
  const t = normalizar(texto.trim())
  if (t.length < 2) return []
  return estado.negocios.filter(n => empiezaPalabra(`${n.nombre} ${n.ciudad} ${n.distrito || ''}`, t))
    .sort((a, b) => (normalizar(b.nombre).startsWith(t) - normalizar(a.nombre).startsWith(t)) || porOpiniones(a, b))
}

// Categorías que coinciden (p. ej. «resta» → Restaurante)
export const OPCIONES_CAT = CATEGORIAS.flatMap(c => c.subcategorias.map(sc => ({
  key: c.id + '/' + sc.id, cat: c, sub: sc, nombre: sc.nombre,
  buscar: [sc.nombre, ...(sc.palabras || [])].join(' ')
})))
export function categoriasPorTexto(texto) {
  const t = normalizar(texto.trim())
  if (t.length < 2) return []
  const rango = o => normalizar(o.nombre).startsWith(t) ? 0 : normalizar(o.nombre).includes(t) ? 1 : 2
  return OPCIONES_CAT.filter(o => empiezaPalabra(o.buscar, t)).sort((a, b) => rango(a) - rango(b)).slice(0, 4)
}

// Personas: solo escribiendo «@» (p. ej. «@davidcruz»)
export const conArroba = texto => texto.trim().startsWith('@')
export function personasPorTexto(texto) {
  const t = normalizar(texto.trim().replace(/^@+/, '')), h = aUsuario(t)
  if (!conArroba(texto) || !h) return []
  return [...personas.value.values()]
    .filter(p => p.usuario.startsWith(h) || empiezaPalabra(p.nombre, t))
    .sort((a, b) => (b.usuario === h) - (a.usuario === h) || b.opiniones - a.opiniones)
    .slice(0, 6)
}

// Ubicación elegida (departamento → provincia → distrito): solo lo de ese lugar. Si en el distrito aún no hay
// lugares, se muestra lo de su provincia; si tampoco, lo del departamento. Los temas (libros, series…) no tienen
// ubicación, lo Online vale para todo el Perú y las consultas se filtran por ciudad.
const mismoDistrito = (a, b) => normalizar(a || '') === normalizar(b || '') || (normalizar(b) === 'santiago de surco' && normalizar(a) === 'surco')
// Valen en cualquier lugar: lo Online, los temas y las consultas sin ciudad
const libre = n => n.online || (n.tipo !== 'lugar' && (!n.comunidad || !n.ciudad))
// Departamento y provincia de una página, según su ciudad y distrito (p. ej. Moquegua + Ilo → Moquegua / Ilo).
// Sirve también para lugares guardados con una ciudad que no es capital (p. ej. «Máncora» → Piura / Talara)
const cacheUbic = new Map()
function ubicDe(n) {
  const k = (n.ciudad || '') + '|' + (n.distrito || '')
  if (cacheUbic.has(k)) return cacheUbic.get(k)
  let r = null
  const porCiudad = DEPARTAMENTOS.filter(d => d.ciudad === n.ciudad)
  for (const d of [...porCiudad, ...DEPARTAMENTOS.filter(d => !porCiudad.includes(d))]) {
    const prov = provinciaDe(d, n.distrito) || provinciaDe(d, n.ciudad)
    if (prov) { r = { dep: d.nombre, prov }; break }
  }
  if (!r && porCiudad.length) r = { dep: porCiudad[0].nombre, prov: '' }
  cacheUbic.set(k, r)
  return r
}
const hayLugares = l => l.some(n => n.tipo === 'lugar' && !n.online)
export function segunUbicacion(lista, estricto = false) {
  if (!ciudadActual.value) return lista
  const dep = departamentoActual.value
  // Departamento: misma ciudad (Lima incluye el Callao) o un lugar que está dentro del departamento
  const enDep = lista.filter(n => libre(n) || n.ciudad === ciudadActual.value || (dep && !n.comunidad && ubicDe(n)?.dep === dep.nombre))
  const prov = provinciaActual.value
  const enProv = prov ? enDep.filter(n => libre(n) || n.comunidad || ubicDe(n)?.prov === prov) : enDep
  const conProv = estricto || hayLugares(enProv) ? enProv : enDep
  if (!distritoActual.value) return conProv
  const enDist = enProv.filter(n => libre(n) || n.comunidad || mismoDistrito(n.distrito, distritoActual.value))
  return estricto || hayLugares(enDist) ? enDist : conProv
}
// Lo de una categoría: su opción concreta; si es la genérica (p. ej. «Restaurante»), toda la categoría
export const deCategoria = o => segunUbicacion(estado.negocios).filter(n => n.categoria === o.cat.id && (n.sub === o.sub.id || o.sub.id === o.cat.subcategorias.find(x => /varios|general/.test(x.id))?.id || o.cat.subcategorias.length === 1))

// Lista única para el desplegable
export function sugerenciasDe(texto) {
  const t = normalizar(texto.trim())
  if (t.length < 2) return []
  const cats = categoriasPorTexto(texto).map(o => ({ key: 'c' + o.key, cat: o, peso: deCategoria(o).reduce((s, n) => s + resumen(n).total, 0), nombre: o.nombre }))
  // Al buscar, el filtro de ubicación es estricto (en el distrito Ilo no salen lugares de El Algarrobal)
  const pags = segunUbicacion(paginasPorNombre(texto), true).slice(0, 8).map(n => ({ key: n.id, n, peso: resumen(n).total, nombre: n.nombre }))
  const empieza = x => normalizar(x.nombre).startsWith(t)
  return [...cats, ...pags].sort((a, b) => empieza(b) - empieza(a) || b.peso - a.peso).slice(0, 10)
}

// Tipo de página: votación, consulta u opiniones
export const tipoIcono = n => n.comunidad ? 'megafono' : esVS(n) ? 'grafico' : 'estrella'
export const tipoTitulo = n => n.comunidad ? 'Consulta' : esVS(n) ? 'Votación' : 'Opiniones'
export const tipoDe = n => { const c = categoriaPorId[n.categoria]; return c?.subcategorias.find(s => s.id === n.sub)?.nombre || c?.nombre || '' }
export const lugarDe = n => n.online ? 'Online' : [n.distrito, n.ciudad].filter(Boolean).join(', ')
export const inicialesDe = t => (t || '?').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase()

// Tendencias (las mismas listas que el inicio): «Opina» y «Consulta»
export const tendOpina = computed(() => (ciudadActual.value
  ? segunUbicacion(estado.negocios.filter(n => n.tipo === 'lugar')).sort(porOpiniones).slice(0, 6).map(n => ({ id: n.id, n }))
  : TENDENCIAS.map(t => ({ ...t, n: negocioPorId(t.id) })).filter(t => t.n)).filter(t => !esVS(t.n) && !t.n.comunidad))
export const tendConsulta = computed(() => {
  const todas = estado.negocios.filter(n => n.comunidad)
  const aqui = ciudadActual.value ? todas.filter(n => !n.ciudad || n.online || n.ciudad === ciudadActual.value) : todas
  return aqui.sort(porOpiniones).map(n => ({ id: n.id, n }))
})
// Puesto en Tendencias (1, 2, 3…) o 0 si no está entre las primeras
export function puestoTendencia(n) {
  const i = (n.comunidad ? tendConsulta.value : tendOpina.value).findIndex(t => t.id === n.id)
  return i >= 0 && i < 8 ? i + 1 : 0
}
