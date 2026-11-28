<script setup>
// Abrir una comunidad: una pregunta para conversar con todos (p. ej. «¿Qué restobares en Lima recomiendan?»).
// Se llega desde «Tu opinión» (invitación) y queda como página propia, con comentarios sin estrellas.
import { ref, computed, nextTick, onMounted } from 'vue'
import Icono from './Icono.vue'
import { crearComunidad, estado } from '../store.js'
import { CATEGORIAS } from '../data/categorias.js'
import { DEPARTAMENTOS } from '../data/ubicaciones.js'

const props = defineProps({ pregunta: { type: String, default: '' }, categoria: { type: String, default: '' }, ciudad: { type: String, default: '' }, distrito: { type: String, default: '' } })
const emit = defineEmits(['volver', 'creada'])

const preg = ref(props.pregunta)
const desc = ref('')
const cat = ref(props.categoria && props.categoria !== 'otros' ? props.categoria : '')
const ciudadIni = props.ciudad || (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.ciudad || '' : '')
const depto = ref(DEPARTAMENTOS.find(d => d.ciudad && d.ciudad === ciudadIni)?.nombre || '')
const distrito = ref(props.distrito || '')
const online = ref(false)
const deptoSel = computed(() => DEPARTAMENTOS.find(d => d.nombre === depto.value) || null)
const MAX_DESC = 280
const listo = computed(() => preg.value.trim().length >= 8 && !!cat.value)

const campo = ref(null)
onMounted(() => nextTick(() => campo.value?.focus()))

function abrir() {
  if (!listo.value) return
  let p = preg.value.trim()
  // Si es una pregunta sin signos, se los ponemos: «que restobares recomiendan» → «¿Que restobares recomiendan?»
  if (!/[?¿]/.test(p) && /^(qu[eé]|c[oó]mo|d[oó]nde|cu[aá]l|cu[aá]nto|por qu[eé]|alguien|recomi)/i.test(p)) p = `¿${p[0].toUpperCase()}${p.slice(1)}?`
  const d = deptoSel.value
  const n = crearComunidad({ pregunta: p, descripcion: desc.value, categoria: cat.value, ciudad: d?.ciudad || '', distrito: d ? distrito.value : '', online: online.value })
  emit('creada', n)
}
</script>

<template>
  <div class="hoja cc" role="dialog" aria-modal="true" aria-labelledby="ccTit">
    <div class="cc__cab">
      <span class="cc__ic" aria-hidden="true"><Icono nombre="comunidad" :tam="22" /></span>
      <div>
        <h2 id="ccTit">Abrir una comunidad</h2>
        <p>Haz una pregunta y conversa con todos.</p>
      </div>
    </div>

    <label class="cc__campo">Tu pregunta
      <input ref="campo" v-model="preg" class="input" maxlength="100" placeholder="¿Qué restobares en Lima recomiendan?" />
    </label>
    <label class="cc__campo"><span>Cuéntanos más <small>(opcional)</small></span>
      <textarea v-model="desc" class="input" rows="3" :maxlength="MAX_DESC" placeholder="Quiero salir este fin de semana. ¿Qué lugares tienen buena comida, ambiente y música?"></textarea>
    </label>
    <label class="cc__campo">Tema
      <select v-model="cat" class="input">
        <option value="" disabled>Elige el tema</option>
        <option v-for="c in CATEGORIAS" :key="c.id" :value="c.id">{{ c.nombre }}</option>
      </select>
    </label>
    <div v-if="!online" class="cc__dos">
      <label class="cc__campo"><span>Ubicación <small>(opcional)</small></span>
        <select v-model="depto" class="input" @change="distrito = ''">
          <option value="">Todo el Perú</option>
          <option v-for="d in DEPARTAMENTOS" :key="d.nombre" :value="d.nombre">{{ d.nombre }}</option>
        </select>
      </label>
      <label class="cc__campo"><span>Distrito <small>(opcional)</small></span>
        <select v-model="distrito" class="input" :disabled="!deptoSel || !deptoSel.distritos.length">
          <option value="">{{ deptoSel ? 'Todo ' + deptoSel.nombre : '—' }}</option>
          <option v-for="di in deptoSel?.distritos || []" :key="di" :value="di">{{ di }}</option>
        </select>
      </label>
    </div>
    <label class="cc__online">
      <input v-model="online" type="checkbox" class="cc__sr" />
      <span class="cc__caja" aria-hidden="true"><Icono nombre="check" :tam="13" :grosor="3" /></span>
      Online <small>(no es de una ciudad)</small>
    </label>

    <button class="btn btn-primario btn-lg btn-bloque" :disabled="!listo" @click="abrir"><Icono nombre="comunidad" :tam="19" /> Abrir comunidad</button>
    <button class="cc__volver" @click="emit('volver')">Volver a opinar</button>
  </div>
</template>

<style scoped>
.cc { position: relative; max-width: 460px; max-height: min(90dvh, 700px); overflow-y: auto; padding: 22px; display: grid; gap: 14px; align-content: start; }
.cc__cab { display: flex; align-items: center; gap: 12px; }
.cc__ic { flex: none; width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.cc__cab h2 { font-size: 21px; font-weight: 800; }
.cc__cab p { font-size: 14px; color: var(--suave); }
.cc__campo { display: grid; gap: 6px; font-size: 14px; font-weight: 700; color: var(--tinta); min-width: 0; }
.cc__campo small { font-weight: 500; color: var(--suave); }
.cc__campo .input { width: 100%; font-weight: 500; }
.cc__campo textarea { resize: vertical; }
.cc__campo select:disabled { opacity: .6; }
.cc__dos { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.cc__online { display: inline-flex; align-items: center; gap: 9px; justify-self: start; margin-top: -4px; font-size: 14px; font-weight: 500; color: var(--texto); cursor: pointer; }
.cc__online small { color: var(--suave); font-size: 12.5px; }
.cc__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.cc__caja { flex: none; width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid #c9c3d9; background: #fff; display: grid; place-items: center; color: transparent; }
.cc__online input:checked + .cc__caja { background: var(--primario); border-color: var(--primario); color: #fff; }
.cc__volver { justify-self: center; border: 0; background: none; color: var(--suave); font-weight: 600; cursor: pointer; padding: 6px 10px; margin-top: -6px; }
@media (max-width: 640px) { .cc { width: 100%; max-width: 420px; border-radius: 18px; max-height: min(88dvh, 700px); padding: 18px; gap: 12px; } }
</style>
