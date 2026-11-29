<script setup>
// Buscador de la barra superior: se comporta igual que el del inicio (misma lista desplegable).
// Enter: entra a la página si el nombre coincide exacto; si no, abre «Crear» con lo escrito.
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import SugerenciasBusqueda from './SugerenciasBusqueda.vue'
import { normalizar } from '../lib/buscar.js'
import { paginasPorNombre, personasPorTexto, conArroba, sugerenciasDe } from '../lib/sugerencias.js'
import { abrirCalificar } from '../store.js'

const props = defineProps({ inicial: { type: String, default: '' }, grande: Boolean, placeholder: { type: String, default: 'Busca un tema o lugar…' } })
const router = useRouter()
const q = ref(props.inicial)
const abierto = ref(false)
watch(() => props.inicial, v => (q.value = v))
const desplegado = computed(() => abierto.value && normalizar(q.value.trim()).length >= 2 && (conArroba(q.value) || sugerenciasDe(q.value).length > 0))
// «Crear» dentro del buscador cuando lo escrito no existe (no con «@»)
const puedeCrear = computed(() => normalizar(q.value.trim()).length >= 2 && !conArroba(q.value) && !paginasPorNombre(q.value).some(n => normalizar(n.nombre) === normalizar(q.value.trim())))

function cerrar() { abierto.value = false; document.activeElement?.blur?.() }
function irAPersona(p) { cerrar(); q.value = ''; router.push(p.yo ? '/perfil' : `/@${p.usuario}`) }
function irAPagina(n) { cerrar(); q.value = ''; router.push(`/negocio/${n.id}`) }
function irCategoria(o) { cerrar(); q.value = ''; router.push({ path: '/buscar', query: { cat: o.cat.id, sub: o.sub.id } }) }
function crear() { const t = q.value.trim(); cerrar(); q.value = ''; abrirCalificar('', t, true) }
function buscar() {
  const t = q.value.trim()
  if (conArroba(t)) { const p = personasPorTexto(t)[0]; return p ? irAPersona(p) : null }
  const exacta = paginasPorNombre(t).find(n => normalizar(n.nombre) === normalizar(t))
  if (exacta) return irAPagina(exacta)
  // Igual que en el inicio: si no existe, Enter abre «Crear» (un solo paso)
  if (normalizar(t).length >= 2) return crear()
  cerrar()
  router.push('/buscar')
}
</script>

<template>
  <div class="bus" :class="{ 'bus--grande': grande }" @focusout="e => !$el.contains(e.relatedTarget) && (abierto = false)">
    <form class="bus__caja" :class="{ creando: puedeCrear }" role="search" @submit.prevent="buscar">
      <Icono nombre="buscar" :tam="grande ? 22 : 19" class="bus__lupa" />
      <input v-model="q" class="bus__input" type="search" :placeholder="placeholder" aria-label="Buscar"
        autocomplete="off" @focus="abierto = true" @input="abierto = true" @keydown.esc="abierto = false" />
      <button v-if="puedeCrear" type="button" class="bus__crear" @mousedown.prevent @click="crear"><Icono nombre="mas" :tam="15" :grosor="2.4" /> Crear</button>
      <button v-if="grande" class="btn btn-primario bus__btn" type="submit">Buscar</button>
    </form>
    <Transition name="desp">
      <SugerenciasBusqueda v-if="desplegado" :texto="q" @persona="irAPersona" @categoria="irCategoria" @pagina="irAPagina" />
    </Transition>
  </div>
</template>

<style scoped>
.bus { position: relative; width: 100%; }
.bus__caja { display: flex; align-items: center; gap: 10px; height: 50px; padding: 0 8px 0 16px; border-radius: 12px; background: #fff; border: 1.5px solid var(--linea); transition: border-color .2s ease, box-shadow .2s ease; }
.bus__caja:focus-within { border-color: var(--primario); box-shadow: 0 0 0 4px var(--primario-100); }
.bus__lupa { color: var(--suave); flex: none; }
.bus__input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; font-size: 16px; }
.bus__input::-webkit-search-cancel-button { cursor: pointer; }
/* Sin el anillo general de foco en el campo: el borde morado ya lo pone la caja (evita el doble recuadro) */
.bus__input:focus, .bus__input:focus-visible { outline: 0 !important; box-shadow: none !important; border-radius: 0; }
.bus--grande .bus__caja { height: 64px; border-radius: 12px; padding: 0 8px 0 20px; border: 0; box-shadow: 0 20px 50px -20px rgba(0,0,0,.45); }
.bus--grande .bus__input { font-size: 17px; }
.bus__btn { height: 48px; border-radius: 13px; padding: 0 24px; }
.bus__crear { flex: none; display: inline-flex; align-items: center; gap: 4px; height: 34px; padding: 0 12px; border: 0; border-radius: 9px; background: var(--primario-50); color: var(--primario-700); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.bus__crear:hover { background: var(--primario-100); }
.bus__caja.creando .bus__input { color: var(--primario); }
@media (max-width: 640px) {
  .bus--grande .bus__caja { height: 56px; padding-left: 14px; }
  .bus__btn { display: none; }
}
.desp-enter-active, .desp-leave-active { transition: opacity .15s ease, transform .15s ease; }
.desp-enter-from, .desp-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
