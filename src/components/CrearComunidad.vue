<script setup>
// Crear consulta pública (diseño de David): pregunta, contexto opcional, temática, quiénes participan
// (una ciudad / distrito, todo el Perú o «Todos participan (online)») y una encuesta opcional de 2 a 4 opciones.
// (Debate y consulta se fusionaron: ya no hay «debate» aparte.)
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import Icono from './Icono.vue'
import Desplegable from './Desplegable.vue'
import { crearComunidad, estado } from '../store.js'
import { CATEGORIAS, CIUDADES } from '../data/categorias.js'
import { DEPARTAMENTOS } from '../data/ubicaciones.js'

const props = defineProps({ pregunta: { type: String, default: '' }, categoria: { type: String, default: '' }, ciudad: { type: String, default: '' }, distrito: { type: String, default: '' }, debate: { type: Boolean, default: false } })
const emit = defineEmits(['volver', 'creada', 'tipo'])

const MAX_PREG = 50 // cabe en 2 líneas en el celular (Tendencias)
const MAX_DESC = 95
const MAX_OP = 30
const MAX_OPCIONES = 4
const preg = ref(props.pregunta.slice(0, MAX_PREG))
const desc = ref('')
const cat = ref(props.categoria && props.categoria !== 'otros' ? props.categoria : '')

// Quiénes participan: una ciudad / distrito, todo el Perú, o la casilla «Todos participan (online)»
const PERU = 'peru|'
const UBICACIONES = CIUDADES.map(c => {
  // Lima reúne sus distritos y los del Callao
  const distritos = DEPARTAMENTOS.filter(x => x.ciudad === c).flatMap(x => x.principales)
  return { ciudad: c, distritos: [...new Set(distritos)].filter(di => di !== c) }
})
const ciudadIni = props.ciudad || (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.ciudad || '' : '')
const distIni = props.ciudad ? props.distrito : (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.distrito || '' : '')
const ubic = ref(ciudadIni ? `${ciudadIni}|${distIni && distIni !== ciudadIni ? distIni : ''}` : '')
const enLinea = ref(false)
watch(enLinea, v => { if (v) ubic.value = '' })
watch(ubic, v => { if (v) enLinea.value = false })

// Encuesta (opcional): de 2 a 4 opciones
const encuesta = ref(props.debate)
const opciones = ref(['', ''])
// Pregunta con «X VS Y»: la encuesta se activa y sus opciones se llenan solas
{ const m = preg.value.split(/\s+vs\.?\s+/i); if (m.length === 2) { encuesta.value = true; opciones.value = [m[0].replace(/^¿/, '').trim().slice(0, MAX_OP), m[1].replace(/\?$/, '').trim().slice(0, MAX_OP)] } }
function agregarOpcion() { if (opciones.value.length < MAX_OPCIONES) { opciones.value.push(''); nextTick(() => document.querySelector(`#ccOp${opciones.value.length - 1}`)?.focus()) } }
function quitarOpcion(i) { if (opciones.value.length > 2) opciones.value.splice(i, 1) }
const llenas = computed(() => opciones.value.map(o => o.trim()).filter(Boolean))

const listo = computed(() => preg.value.trim().length >= 5 && !!cat.value && (enLinea.value || !!ubic.value) && (!encuesta.value || llenas.value.length >= 2))

// Opciones de los desplegables (con el diseño de la app)
const gruposCat = [{ opciones: CATEGORIAS.map(c => ({ valor: c.id, texto: c.nombre })) }]
const gruposUbic = [
  { opciones: [{ valor: PERU, texto: 'Todo el Perú' }] },
  ...UBICACIONES.map(u => ({ titulo: u.ciudad, opciones: [{ valor: u.ciudad + '|', texto: `${u.ciudad} (toda la ciudad)` }, ...u.distritos.map(di => ({ valor: u.ciudad + '|' + di, texto: `${di}, ${u.ciudad}` }))] }))
]
const campo = ref(null)
onMounted(() => nextTick(() => campo.value?.focus()))

function abrir() {
  if (!listo.value) return
  let p = preg.value.trim()
  // Si es una pregunta sin signos, se los ponemos: «que restobares recomiendan» → «¿Que restobares recomiendan?»
  if (!/[?¿]/.test(p) && /^(qu[eé]|c[oó]mo|d[oó]nde|cu[aá]l|cu[aá]nto|por qu[eé]|alguien|recomi)/i.test(p)) p = `¿${p[0].toUpperCase()}${p.slice(1)}?`
  const online = enLinea.value
  const [ciudad = '', distrito = ''] = online || ubic.value === PERU ? [] : (ubic.value || '').split('|')
  const n = crearComunidad({ pregunta: p, descripcion: desc.value.trim(), categoria: cat.value, ciudad, distrito, online, opciones: encuesta.value ? llenas.value : null })
  emit('creada', n)
}
</script>

<template>
  <div class="hoja cc" role="dialog" aria-modal="true" aria-labelledby="ccTit">
    <div class="cc__cab">
      <h2 id="ccTit" class="cc__tit"><span>Crear</span> Consulta Pública</h2>
      <!-- Pestañas solo con íconos: Calificación (estrella) y Consulta pública (megáfono, elegida) -->
      <div class="modo" role="tablist" aria-label="Qué quieres hacer">
        <button type="button" role="tab" aria-selected="false" aria-label="Calificación" title="Calificación" class="modo__b" @click="emit('volver')"><Icono nombre="estrella" :tam="21" /></button>
        <button type="button" role="tab" aria-selected="true" aria-label="Consulta pública" title="Consulta pública" class="modo__b on"><Icono nombre="megafono" :tam="21" /></button>
      </div>
    </div>

    <!-- La pregunta, destacada en morado, con su contador -->
    <div class="cc__preg">
      <input ref="campo" v-model="preg" class="cc__preg-in" :maxlength="MAX_PREG" placeholder="¿Qué restobares en Lima recomiendan?" aria-label="Tu pregunta" />
      <small class="cc__cont" :class="{ tope: preg.length >= MAX_PREG }">{{ preg.length }}/{{ MAX_PREG }}</small>
    </div>

    <label class="cc__campo"><span class="cc__lbl">Contexto <small>(opcional)</small></span>
      <span class="cc__ctx-w">
        <textarea v-model="desc" class="cc__ctx" :maxlength="MAX_DESC" placeholder="Cuéntanos un poco más sobre tu pregunta."></textarea>
        <small class="cc__cont cc__cont--ctx" :class="{ tope: desc.length >= MAX_DESC }">{{ desc.length }}/{{ MAX_DESC }}</small>
      </span>
    </label>

    <div class="cc__dos">
      <div class="cc__sel"><Icono nombre="etiqueta" :tam="18" class="cc__sel-ic" />
        <Desplegable v-model="cat" :grupos="gruposCat" placeholder="Elegir temática" etiqueta="Temática" />
      </div>
      <div class="cc__sel" :class="{ off: enLinea }"><Icono nombre="comunidad" :tam="18" class="cc__sel-ic" />
        <Desplegable v-model="ubic" :grupos="gruposUbic" :deshabilitado="enLinea" placeholder="Solo participan:" etiqueta="Solo participan" />
      </div>
    </div>

    <!-- «Todos participan (online)» a la izquierda y el interruptor de la encuesta a la derecha -->
    <div class="cc__fila">
      <label class="cc__check" :class="{ on: enLinea }"><input v-model="enLinea" type="checkbox" class="cc__sr" /><span class="cc__caja" aria-hidden="true"><Icono nombre="check" :tam="14" :grosor="3" /></span><span>Todos participan <small>(online)</small></span></label>
      <button type="button" class="cc__enc" :class="{ on: encuesta }" :aria-pressed="encuesta" @click="encuesta = !encuesta">Agregar encuesta <span class="cc__sw" aria-hidden="true"></span></button>
    </div>

    <!-- Encuesta: de 2 a 4 opciones; la × aparece cuando hay más de dos -->
    <div v-if="encuesta" class="cc__enc-panel">
      <div class="cc__ops">
        <label v-for="(o, i) in opciones" :key="i" class="cc__op" :class="{ conx: opciones.length > 2 }">
          <input :id="`ccOp${i}`" v-model="opciones[i]" :maxlength="MAX_OP" :placeholder="`Opción ${i + 1}`" :aria-label="`Opción ${i + 1}`" />
          <small :class="{ tope: o.length >= MAX_OP }">{{ o.length }}/{{ MAX_OP }}</small>
          <button v-if="opciones.length > 2" type="button" class="cc__quitar" :aria-label="`Eliminar opción ${i + 1}`" title="Eliminar opción" @click.prevent="quitarOpcion(i)">×</button>
        </label>
      </div>
      <button v-if="opciones.length < MAX_OPCIONES" type="button" class="cc__mas" @click="agregarOpcion">+ Añadir opción</button>
    </div>

    <button class="cc__publicar" :class="{ listo }" :disabled="!listo" @click="abrir"><span>Publicar</span> Consulta</button>
  </div>
</template>

<style scoped>
.cc { position: relative; max-width: 460px; max-height: min(92dvh, 760px); overflow-y: auto; padding: 21px 22px; display: grid; gap: 0; align-content: start; border-radius: 21px; }
.cc__cab { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.cc__tit { font-size: 21px; font-weight: 800; letter-spacing: -.02em; line-height: 1.2; }
.cc__tit span { font-size: .78em; font-weight: 500; color: #77777e; }
.modo { display: flex; gap: 8px; }
.modo__b { width: 46px; height: 40px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 12px; background: none; color: #777780; cursor: pointer; }
.modo__b:hover, .modo__b.on { color: #8b5bd6; }
/* Pregunta en morado suave */
.cc__preg { position: relative; margin-bottom: 14px; }
.cc__preg-in { width: 100%; height: 52px; padding: 0 64px 0 16px; border: 1px solid #e5d8fb; border-radius: 13px; background: #f3edff; color: #4b16a6; -webkit-text-fill-color: #4b16a6; caret-color: #4b16a6; font: inherit; font-size: 16px; font-weight: 700; outline: none; }
.cc__preg-in::placeholder { -webkit-text-fill-color: #8d6fd0; color: #8d6fd0; opacity: 1; }
.cc__preg-in:focus { border-color: #b995f2; box-shadow: 0 0 0 2px rgba(185, 149, 242, .13); }
.cc__preg .cc__cont { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.cc__cont { font-size: 12px; color: #85858d; font-variant-numeric: tabular-nums; }
.cc__cont.tope { color: #d14343; }
.cc__campo { display: grid; gap: 7px; margin-bottom: 14px; }
.cc__lbl { font-size: 14px; font-weight: 700; color: var(--tinta); }
.cc__lbl small { font-size: 12px; font-weight: 400; color: #77777e; }
.cc__ctx-w { position: relative; display: block; }
.cc__ctx { display: block; width: 100%; height: 86px; padding: 12px 16px 26px; border: 1px solid #dedee3; border-radius: 12px; background: #fff; font: inherit; font-size: 16px; line-height: 1.45; color: #17171c; resize: none; outline: none; }
.cc__ctx::placeholder { color: #77777d; }
.cc__ctx:focus { border-color: #b995f2; box-shadow: 0 0 0 2px rgba(185, 149, 242, .13); }
.cc__cont--ctx { position: absolute; right: 12px; bottom: 8px; font-size: 11px; color: #a0a0a7; pointer-events: none; }
/* Temática y «Solo participan»: desplegables con su ícono a la izquierda */
.cc__dos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cc__sel { position: relative; min-width: 0; }
.cc__sel-ic { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); z-index: 1; color: #777780; pointer-events: none; }
.cc__sel.off .cc__sel-ic { opacity: .45; }
.cc__sel :deep(.dsp__btn) { height: 52px; padding-left: 42px; border-color: #dedee3; font-size: 15px; }
.cc__fila { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 12px; }
.cc__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.cc__check { display: inline-flex; align-items: center; gap: 9px; min-width: 0; font-size: 13.5px; font-weight: 500; color: #55555d; cursor: pointer; user-select: none; }
.cc__check small { font-size: 12px; }
.cc__caja { flex: none; width: 22px; height: 22px; border-radius: 6px; border: 1.5px solid #d8d6dd; background: #fff; display: grid; place-items: center; color: transparent; transition: background .15s, border-color .15s; }
.cc__check.on .cc__caja { background: #a77ae9; border-color: #a77ae9; color: #fff; }
.cc__check input:focus-visible + .cc__caja { box-shadow: 0 0 0 3px var(--primario-100); }
/* Interruptor «Agregar encuesta» */
.cc__enc { flex: none; display: inline-flex; align-items: center; gap: 10px; padding: 5px 0; border: 0; background: none; font: inherit; font-size: 14px; font-weight: 600; color: #77777e; cursor: pointer; }
.cc__enc.on { color: #8b5bd6; }
.cc__sw { position: relative; width: 34px; height: 20px; border-radius: 99px; background: #e5e5e9; transition: background .18s; }
.cc__sw::after { content: ''; position: absolute; left: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 1px rgba(0, 0, 0, .08); transition: transform .18s; }
.cc__enc.on .cc__sw { background: #c7b2e8; }
.cc__enc.on .cc__sw::after { transform: translateX(14px); }
.cc__enc-panel { margin-top: 12px; }
.cc__ops { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.cc__op { position: relative; display: block; min-width: 0; }
.cc__op input { width: 100%; height: 44px; padding: 0 50px 0 12px; border: 1px solid #dedee3; border-radius: 10px; background: #fff; font: inherit; font-size: 14px; color: #17171c; outline: none; }
.cc__op.conx input { padding-right: 70px; }
.cc__op input:focus { border-color: #b995f2; }
.cc__op input::placeholder { color: #77777e; }
.cc__op small { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); font-size: 11px; color: #92929a; pointer-events: none; }
.cc__op.conx small { right: 32px; }
.cc__op small.tope { color: #d14343; }
.cc__quitar { position: absolute; right: 7px; top: 50%; transform: translateY(-50%); width: 20px; height: 20px; padding: 0; border: 0; border-radius: 50%; background: #f0eff3; color: #888891; font: inherit; font-size: 16px; line-height: 20px; cursor: pointer; }
.cc__quitar:hover { background: #e7e1f1; color: #7548bd; }
.cc__mas { justify-self: start; margin-top: 8px; padding: 4px 0; border: 0; background: none; font: inherit; font-size: 13px; font-weight: 500; color: #8b5bd6; cursor: pointer; }
/* Publicar: gris mientras falta algo; morado cuando está listo */
.cc__publicar { width: 100%; height: 58px; margin-top: 14px; border: 0; border-radius: 12px; background: #dedee3; color: #fff; font: inherit; font-size: 16px; font-weight: 700; cursor: not-allowed; }
.cc__publicar span { font-weight: 500; opacity: .9; }
.cc__publicar.listo { background: #6115f0; cursor: pointer; }
.cc__publicar.listo:hover { background: #510fd0; }
@media (max-width: 640px) { .cc { width: 100%; max-width: 440px; border-radius: 20px; padding: 20px 18px; } }
@media (max-width: 390px) {
  .cc { padding: 18px 15px; }
  .cc__tit { font-size: 19px; }
  .modo__b { width: 40px; }
  .cc__dos { gap: 9px; }
  .cc__sel :deep(.dsp__btn) { font-size: 13px; padding-left: 38px; }
  .cc__sel-ic { left: 11px; }
  .cc__fila { flex-wrap: wrap; }
}
@media (max-width: 360px) { .cc__ops { grid-template-columns: 1fr; } }
/* Celular angosto: temática y participantes uno debajo del otro, sin cortar el texto (QA BUG-16) */
@media (max-width: 420px) { .cc__dos { grid-template-columns: 1fr; gap: 10px; } }
</style>
