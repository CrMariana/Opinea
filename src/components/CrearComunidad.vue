<script setup>
// Crear consulta: una pregunta para que todos respondan (p. ej. «¿Qué restobares en Lima recomiendan?»).
// Se llega desde «Tu opinión» (invitación) y queda como página propia, con respuestas sin estrellas.
// Desde la pestaña «Debate» del formulario de opinión: siempre es un debate con dos opciones para votar.
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import Icono from './Icono.vue'
import Desplegable from './Desplegable.vue'
import { crearComunidad, estado } from '../store.js'
import { CATEGORIAS, CIUDADES } from '../data/categorias.js'
import { DEPARTAMENTOS } from '../data/ubicaciones.js'

const props = defineProps({ pregunta: { type: String, default: '' }, categoria: { type: String, default: '' }, ciudad: { type: String, default: '' }, distrito: { type: String, default: '' } })
const emit = defineEmits(['volver', 'creada'])

const preg = ref(props.pregunta)
const desc = ref('')
const cat = ref(props.categoria && props.categoria !== 'otros' ? props.categoria : '')
// Ubicación: una ciudad / distrito en el desplegable, o las casillas «Sin ubicación» / «Online»
const UBICACIONES = CIUDADES.map(c => {
  // Lima reúne sus distritos y los del Callao
  const distritos = DEPARTAMENTOS.filter(x => x.ciudad === c).flatMap(x => x.principales)
  return { ciudad: c, distritos: [...new Set(distritos)].filter(di => di !== c) }
})
const ciudadIni = props.ciudad || (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.ciudad || '' : '')
const distIni = props.ciudad ? props.distrito : (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.distrito || '' : '')
const ubic = ref(ciudadIni ? `${ciudadIni}|${distIni && distIni !== ciudadIni ? distIni : ''}` : '')
const MAX_PREG = 50 // cabe en 2 líneas en el celular (Tendencias)
const MAX_DESC = 400
const MAX_OP = 30
// Desde la pestaña «Debate» siempre se crea un debate (dos opciones para votar)
const debate = ref(true)
const opA = ref('')
const opB = ref('')
// Máximo 30 caracteres por opción: lo que pase del límite no se escribe (también al pegar)
watch([opA, opB], ([a, b]) => { if (a.length > MAX_OP) opA.value = a.slice(0, MAX_OP); if (b.length > MAX_OP) opB.value = b.slice(0, MAX_OP) })
const listo = computed(() => preg.value.trim().length >= 8 && !!cat.value && !!opA.value.trim() && !!opB.value.trim())

// Si la pregunta trae «X VS Y», las opciones se llenan solas
{ const m = preg.value.split(/\s+vs\.?\s+/i); if (m.length === 2) { opA.value = m[0].replace(/^¿/, '').trim().slice(0, MAX_OP); opB.value = m[1].replace(/\?$/, '').trim().slice(0, MAX_OP) } }
// Opciones de los desplegables (con el diseño de la app)
const gruposCat = [{ opciones: CATEGORIAS.map(c => ({ valor: c.id, texto: c.nombre })) }]
const gruposUbic = [
  ...UBICACIONES.map(u => ({ titulo: u.ciudad, opciones: [{ valor: u.ciudad + '|', texto: `${u.ciudad} (toda la ciudad)` }, ...u.distritos.map(di => ({ valor: u.ciudad + '|' + di, texto: `${di}, ${u.ciudad}` }))] }))
]
// Casillas: una excluye a la otra y, marcadas, vacían el desplegable
const sinUbic = ref(false)
const enLinea = ref(false)
watch(sinUbic, v => { if (v) { enLinea.value = false; ubic.value = '' } })
watch(enLinea, v => { if (v) { sinUbic.value = false; ubic.value = '' } })
watch(ubic, v => { if (v) { sinUbic.value = false; enLinea.value = false } })
const campo = ref(null)
onMounted(() => nextTick(() => campo.value?.focus()))

function abrir() {
  if (!listo.value) return
  let p = preg.value.trim()
  // Si es una pregunta sin signos, se los ponemos: «que restobares recomiendan» → «¿Que restobares recomiendan?»
  if (!/[?¿]/.test(p) && /^(qu[eé]|c[oó]mo|d[oó]nde|cu[aá]l|cu[aá]nto|por qu[eé]|alguien|recomi)/i.test(p)) p = `¿${p[0].toUpperCase()}${p.slice(1)}?`
  const online = enLinea.value
  const [ciudad = '', distrito = ''] = online ? [] : (ubic.value || '').split('|')
  const n = crearComunidad({ pregunta: p, descripcion: desc.value, categoria: cat.value, ciudad, distrito, online, opciones: debate.value ? [opA.value, opB.value] : null })
  emit('creada', n)
}
</script>

<template>
  <!-- Formulario simple: los mismos campos, menos texto y menos cajas -->
  <div class="hoja cc" role="dialog" aria-modal="true" aria-labelledby="ccTit">
    <h2 id="ccTit" class="cc__tit">Crear debate</h2>
    <!-- Las mismas pestañas de «Tu opinión»: se puede volver a opinar desde aquí -->
    <div class="modo" role="tablist" aria-label="Qué quieres hacer">
      <button type="button" role="tab" aria-selected="false" class="modo__b" @click="emit('volver')"><Icono nombre="estrella" :tam="16" /> Consulta</button>
      <button type="button" role="tab" aria-selected="true" class="modo__b on"><Icono nombre="encuesta" :tam="16" /> Debate</button>
    </div>

    <label class="cc__campo"><span class="cc__fila">Tu pregunta <small v-if="preg.length >= MAX_PREG * .8" class="cc__cont" :class="{ tope: preg.length >= MAX_PREG }">{{ preg.length }}/{{ MAX_PREG }}</small></span>
      <input ref="campo" v-model="preg" class="input" :maxlength="MAX_PREG" placeholder="¿Qué restobares en Lima recomiendan?" />
    </label>
    <div class="cc__dos">
      <div class="cc__campo"><span>Categoría</span>
        <Desplegable v-model="cat" :grupos="gruposCat" placeholder="Elige" etiqueta="Categoría" />
      </div>
      <div class="cc__campo"><span>Ubicación <small>(opcional)</small></span>
        <Desplegable v-model="ubic" :grupos="gruposUbic" placeholder="Elige" etiqueta="Ubicación" />
      </div>
    </div>
    <!-- Sin ubicación u Online: como casillas -->
    <div class="cc__checks">
      <label class="cc__check" :class="{ on: sinUbic }"><input v-model="sinUbic" type="checkbox" class="cc__sr" /><span class="cc__caja" aria-hidden="true"><Icono nombre="check" :tam="13" :grosor="3" /></span> Sin ubicación</label>
      <label class="cc__check" :class="{ on: enLinea }"><input v-model="enLinea" type="checkbox" class="cc__sr" /><span class="cc__caja" aria-hidden="true"><Icono nombre="check" :tam="13" :grosor="3" /></span> Online</label>
    </div>

    <!-- Debate: dos opciones para que la gente vote (siempre, sin interruptor) -->
    <div class="cc__ops">
      <label class="cc__op"><input v-model="opA" class="input" :maxlength="MAX_OP" placeholder="Opción 1" aria-label="Opción 1" /><small class="cc__cont" :class="{ tope: opA.length >= MAX_OP }">{{ opA.length }}/{{ MAX_OP }}</small></label>
      <span class="cc__vs" aria-hidden="true">VS</span>
      <label class="cc__op"><input v-model="opB" class="input" :maxlength="MAX_OP" placeholder="Opción 2" aria-label="Opción 2" /><small class="cc__cont" :class="{ tope: opB.length >= MAX_OP }">{{ opB.length }}/{{ MAX_OP }}</small></label>
    </div>

    <button class="btn btn-primario btn-lg btn-bloque" :disabled="!listo" @click="abrir">Crear debate</button>
  </div>
</template>

<style scoped>
.cc { position: relative; max-width: 440px; max-height: min(90dvh, 700px); overflow-y: auto; padding: 22px; display: grid; gap: 14px; align-content: start; }
.cc__tit { font-size: 19px; font-weight: 700; }
.cc__campo { display: grid; gap: 5px; font-size: 13px; font-weight: 600; color: var(--texto); min-width: 0; }
.cc__campo small { font-weight: 400; color: var(--suave); }
.cc__campo .input { width: 100%; font-weight: 500; }
.cc__campo textarea { resize: vertical; min-height: 0; height: 72px; }
.cc__fila { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.cc__cont { font-size: 12px; color: var(--suave); font-variant-numeric: tabular-nums; }
.cc__cont.tope { color: #d14343; }
.cc__checks { display: flex; gap: 18px; margin-top: -4px; }
.cc__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.cc__check { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; color: var(--texto); cursor: pointer; user-select: none; }
.cc__caja { flex: none; width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid #c9c3d9; background: #fff; display: grid; place-items: center; color: transparent; transition: background .15s, border-color .15s; }
.cc__check.on .cc__caja { background: var(--primario); border-color: var(--primario); color: #fff; }
.cc__check input:focus-visible + .cc__caja { box-shadow: 0 0 0 3px var(--primario-100); }
.cc__dos { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.cc__ops { display: grid; gap: 10px; margin-top: 4px; }
.cc__op { position: relative; display: block; }
.cc__ops .input { width: 100%; min-width: 0; padding-right: 52px; }
.cc__op .cc__cont { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.cc__vs { justify-self: center; font-size: 12px; font-weight: 700; color: var(--suave); line-height: 1; }
.modo { display: flex; gap: 6px; padding: 4px; margin-top: -4px; border-radius: 12px; background: #f4f3f8; }
.modo__b { flex: 1 1 0; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 36px; padding: 0 10px; border: 0; border-radius: 9px; background: none; font: inherit; font-size: 13.5px; font-weight: 600; color: var(--suave); cursor: pointer; white-space: nowrap; }
.modo__b:hover { color: var(--primario-700); }
.modo__b.on { background: #fff; color: var(--tinta); box-shadow: 0 1px 3px rgba(20, 10, 60, .12); }
.cc__volver { justify-self: center; border: 0; background: none; color: var(--suave); font-weight: 500; cursor: pointer; padding: 6px 10px; margin-top: -6px; }
@media (max-width: 640px) { .cc { width: 100%; max-width: 420px; border-radius: 18px; max-height: min(88dvh, 700px); padding: 18px; gap: 12px; } }
</style>
