// Menciones con @ (como en Facebook): desde 3 caracteres sugiere páginas de Opinea.
// Se usa en el campo de opinión y en el de comentarios.
import { ref, computed, nextTick } from 'vue'
import { estado, resumen } from '../store.js'
import { normalizar } from './buscar.js'

export const MIN_MENCION = 3

export function usarMenciones(texto, campo, { max = Infinity } = {}) {
  const menciones = ref([])
  const mencion = ref(null) // { inicio, fin, q }
  const idx = ref(0)

  function detectar() {
    const el = campo.value
    if (!el) return
    const fin = el.selectionStart ?? texto.value.length
    const m = /(^|\s)@([^\s@][^@\n]{0,39})$/.exec(texto.value.slice(0, fin))
    if (!m || m[2].trim().length < MIN_MENCION) { mencion.value = null; return }
    mencion.value = { inicio: fin - m[2].length - 1, fin, q: m[2] }
    idx.value = 0
  }

  const sugerencias = computed(() => {
    if (!mencion.value) return []
    const t = normalizar(mencion.value.q.trim())
    return estado.negocios
      .filter(n => normalizar(n.nombre).includes(t))
      .sort((a, b) => (normalizar(b.nombre).startsWith(t) - normalizar(a.nombre).startsWith(t)) || resumen(b).total - resumen(a).total)
      .slice(0, 5)
  })

  function mencionar(n) {
    const { inicio, fin } = mencion.value
    const ins = '@' + n.nombre + ' '
    texto.value = (texto.value.slice(0, inicio) + ins + texto.value.slice(fin)).slice(0, max)
    if (!menciones.value.some(x => x.id === n.id)) menciones.value.push({ id: n.id, nombre: n.nombre })
    mencion.value = null
    const pos = inicio + ins.length
    nextTick(() => { campo.value?.focus(); campo.value?.setSelectionRange(pos, pos) })
  }

  // Devuelve true si la tecla la usó la lista (para no enviar el formulario, etc.)
  function tecla(e) {
    if (!mencion.value || !sugerencias.value.length) return false
    const total = sugerencias.value.length
    if (e.key === 'ArrowDown') idx.value = (idx.value + 1) % total
    else if (e.key === 'ArrowUp') idx.value = (idx.value - 1 + total) % total
    else if (e.key === 'Enter' || e.key === 'Tab') mencionar(sugerencias.value[idx.value])
    else if (e.key === 'Escape') { e.stopPropagation(); mencion.value = null }
    else return false
    e.preventDefault()
    return true
  }

  // Al escribir: guarda el valor del campo (también durante el autocorrector o el dictado de iOS) y busca la @
  function alEscribir(e) { texto.value = e.target.value; detectar() }

  // Solo las menciones que siguen en el texto
  const vigentes = () => menciones.value.filter(m => texto.value.includes('@' + m.nombre))
  function limpiar() { menciones.value = []; mencion.value = null }
  function cerrar() { mencion.value = null }

  return { mencion, sugerencias, idx, detectar, mencionar, tecla, alEscribir, vigentes, limpiar, cerrar }
}
