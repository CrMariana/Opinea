<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import { sugerir, normalizar } from '../lib/buscar.js'
import { estado, registrarBusqueda, ciudadActual, personas, aUsuario } from '../store.js'

const props = defineProps({ inicial: { type: String, default: '' }, grande: Boolean, placeholder: { type: String, default: 'Busca un tema o lugar…' } })
const router = useRouter()
const q = ref(props.inicial)
const abierto = ref(false)
const activo = ref(-1)
watch(() => props.inicial, v => (q.value = v))

const sug = computed(() => sugerir(estado.negocios, q.value, estado.recientes))
// Personas por nombre o @usuario (con «@» al inicio solo personas)
const conArroba = computed(() => q.value.trim().startsWith('@'))
const gente = computed(() => {
  const t = normalizar(q.value.trim().replace(/^@+/, '')), h = aUsuario(t)
  if (t.length < 2 && !(conArroba.value && h)) return []
  return [...personas.value.values()]
    .filter(p => p.usuario.startsWith(h) || (!conArroba.value && (' ' + normalizar(p.nombre)).includes(' ' + t)))
    .sort((a, b) => (b.usuario === h) - (a.usuario === h) || b.opiniones - a.opiniones)
    .slice(0, conArroba.value ? 6 : 3)
})
// Lista plana para navegar con flechas
const items = computed(() => {
  const out = []
  gente.value.forEach(p => out.push({ tipo: 'persona', p, ir: () => { cerrar(); q.value = ''; router.push(p.yo ? '/perfil' : `/@${p.usuario}`) } }))
  if (conArroba.value) return out
  sug.value.recientes.forEach(t => out.push({ tipo: 'reciente', texto: t, ir: () => buscar(t) }))
  sug.value.rubros.forEach(r => out.push({
    tipo: 'rubro', r,
    ir: () => irRubro(r)
  }))
  sug.value.negocios.forEach(n => out.push({ tipo: 'negocio', n, ir: () => { cerrar(); router.push(`/negocio/${n.id}`) } }))
  return out
})

function irRubro(r) {
  cerrar()
  const query = { cat: r.categoria.id }
  if (r.sub) query.sub = r.sub.id
  if (r.ciudad) query.ciudad = r.ciudad
  router.push({ path: '/buscar', query })
}
function buscar(texto = q.value) {
  const t = texto.trim()
  cerrar()
  if (!t) return router.push('/buscar')
  registrarBusqueda(t)
  router.push({ path: '/buscar', query: { q: t } })
}
function cerrar() { abierto.value = false; activo.value = -1 }
function tecla(e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); activo.value = Math.min(items.value.length - 1, activo.value + 1) }
  else if (e.key === 'ArrowUp') { e.preventDefault(); activo.value = Math.max(-1, activo.value - 1) }
  else if (e.key === 'Enter') { e.preventDefault(); activo.value >= 0 ? items.value[activo.value].ir() : conArroba.value && items.value.length ? items.value[0].ir() : buscar() }
  else if (e.key === 'Escape') cerrar()
}
const ciudadTxt = computed(() => ciudadActual.value)
</script>

<template>
  <div class="bus" :class="{ 'bus--grande': grande, abierto: abierto && items.length }" @focusout="e => !$el.contains(e.relatedTarget) && cerrar()">
    <form class="bus__caja" role="search" @submit.prevent="buscar()">
      <Icono nombre="buscar" :tam="grande ? 22 : 19" class="bus__lupa" />
      <input v-model="q" class="bus__input" type="search" :placeholder="placeholder" aria-label="Buscar negocios"
        autocomplete="off" @input="abierto = true; activo = -1" @keydown="tecla" />
      <button v-if="grande" class="btn btn-primario bus__btn" type="submit">Buscar</button>
    </form>

    <div v-if="abierto && items.length" class="bus__panel" role="listbox">
      <p v-if="sug.recientes.length" class="bus__grupo">Búsquedas recientes</p>
      <template v-for="(it, i) in items" :key="i">
        <p v-if="it.tipo === 'rubro' && (i === 0 || items[i - 1].tipo !== 'rubro')" class="bus__grupo">{{ q ? 'Temas' : 'Explora' }}</p>
        <p v-if="it.tipo === 'persona' && i === 0" class="bus__grupo">Personas</p>
        <p v-if="it.tipo === 'negocio' && (i === 0 || items[i - 1].tipo !== 'negocio')" class="bus__grupo">Negocios</p>
        <button type="button" class="bus__item" :class="{ activo: i === activo }" role="option" tabindex="-1" @mousedown.prevent @click="it.ir()">
          <template v-if="it.tipo === 'reciente'"><span class="bus__ic"><Icono nombre="reloj" :tam="16" /></span>{{ it.texto }}</template>
          <template v-else-if="it.tipo === 'persona'">
            <span class="bus__ic bus__ic--av"><img v-if="it.p.foto" :src="it.p.foto" alt="" /><template v-else>{{ it.p.nombre.split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() }}</template></span>
            <span>{{ it.p.nombre }}<small> · @{{ it.p.usuario }}</small></span>
          </template>
          <template v-else-if="it.tipo === 'rubro'">
            <span class="bus__ic" :style="{ color: it.r.categoria.color, background: it.r.categoria.color + '18' }"><Icono :nombre="it.r.categoria.icono" :tam="16" /></span>
            <span v-if="it.r.sub">{{ it.r.sub.nombre }}<small> en {{ it.r.categoria.nombre }}{{ it.r.ciudad ? ' · ' + it.r.ciudad : '' }}</small></span>
            <span v-else><b>Todo en {{ it.r.categoria.nombre }}</b><small> {{ it.r.ciudad ? '· ' + it.r.ciudad : '· ' + it.r.categoria.lema }}</small></span>
          </template>
          <template v-else>
            <span class="bus__ic"><Icono nombre="tienda" :tam="16" /></span>
            <span>{{ it.n.nombre }}<small> · {{ it.n.ciudad }}</small></span>
          </template>
        </button>
      </template>
      <p v-if="!q && ciudadTxt" class="bus__pie"><Icono nombre="ubicacion" :tam="14" /> Mostrando resultados cerca de {{ ciudadTxt }}</p>
    </div>
  </div>
</template>

<style scoped>
.bus { position: relative; width: 100%; }
.bus__caja { display: flex; align-items: center; gap: 10px; height: 50px; padding: 0 8px 0 16px; border-radius: 12px; background: #fff; border: 1.5px solid var(--linea); transition: border-color .2s ease, box-shadow .2s ease; }
.bus__caja:focus-within { border-color: var(--primario); box-shadow: 0 0 0 4px var(--primario-100); }
.bus__lupa { color: var(--suave); flex: none; }
.bus__input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; font-size: 16px; }
.bus__input::-webkit-search-cancel-button { cursor: pointer; }
.bus--grande .bus__caja { height: 64px; border-radius: 12px; padding: 0 8px 0 20px; border: 0; box-shadow: 0 20px 50px -20px rgba(0,0,0,.45); }
.bus--grande .bus__input { font-size: 17px; }
.bus__btn { height: 48px; border-radius: 13px; padding: 0 24px; }
.bus__panel { position: absolute; left: 0; right: 0; top: calc(100% + 8px); z-index: 60; background: #fff; border-radius: 12px; box-shadow: var(--sombra-lg); padding: 8px; max-height: min(70vh, 460px); overflow-y: auto; animation: aparecer .2s ease both; }
.bus__grupo { font-size: 11.5px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--suave); padding: 10px 10px 4px; }
.bus__item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 0; background: transparent; border-radius: 10px; text-align: left; cursor: pointer; font-size: 15px; color: var(--tinta); }
.bus__item small { color: var(--suave); font-weight: 500; }
.bus__item:hover, .bus__item.activo { background: var(--primario-50); }
.bus__ic--av { border-radius: 50% !important; overflow: hidden; background: var(--degradado) !important; color: #fff !important; font-size: 12px; font-weight: 700; }
.bus__ic--av img { width: 100%; height: 100%; object-fit: cover; }
.bus__ic { width: 32px; height: 32px; flex: none; display: grid; place-items: center; border-radius: 9px; background: var(--fondo); color: var(--suave); }
.bus__pie { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--suave); padding: 10px 10px 6px; border-top: 1px solid var(--linea); margin-top: 6px; }
@media (max-width: 640px) {
  .bus--grande .bus__caja { height: 56px; padding-left: 14px; }
  .bus__btn { display: none; }
}
</style>
