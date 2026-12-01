// Historial de búsqueda (solo en este dispositivo): las últimas páginas, categorías y personas abiertas desde el buscador.
import { ref } from 'vue'

const CLAVE = 'opinea_busquedas'
const MAX = 8
function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]') } catch { return [] } }
export const historial = ref(leer())
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(historial.value)) } catch { /* sin almacenamiento */ } }

// item: { tipo: 'pagina' | 'categoria' | 'persona', id, texto, sub? }
export function recordarBusqueda(item) {
  historial.value = [item, ...historial.value.filter(x => !(x.tipo === item.tipo && x.id === item.id))].slice(0, MAX)
  guardar()
}
export function olvidarBusqueda(item) {
  historial.value = historial.value.filter(x => !(x.tipo === item.tipo && x.id === item.id))
  guardar()
}
export function borrarHistorial() { historial.value = []; guardar() }
