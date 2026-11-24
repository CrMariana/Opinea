<script setup>
// Selector de fecha con el estilo de Opinea (reemplaza al calendario nativo del navegador).
// v-model en formato AAAA-MM-DD. Si está vacío, empieza por el año (cómodo para fechas de nacimiento).
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  max: { type: String, default: '' },
  placeholder: { type: String, default: 'Elige una fecha' },
  aria: { type: String, default: 'Fecha' }
})
const emit = defineEmits(['update:modelValue'])

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DIAS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']
const cap = t => t[0].toUpperCase() + t.slice(1)

const leer = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? { a: +m[1], m: +m[2] - 1, d: +m[3] } : null }
const dosD = n => String(n).padStart(2, '0')
const aTexto = (a, m, d) => `${a}-${dosD(m + 1)}-${dosD(d)}`

const hoy = new Date()
const limite = computed(() => leer(props.max) || null)
const elegida = computed(() => leer(props.modelValue))
const mostrar = computed(() => elegida.value ? `${elegida.value.d} de ${MESES[elegida.value.m]} de ${elegida.value.a}` : '')

const abierto = ref(false)
const vista = ref('dias') // dias | meses | anios
const anio = ref(hoy.getFullYear())
const mes = ref(hoy.getMonth())

function abrir() {
  const base = elegida.value || limite.value || { a: hoy.getFullYear(), m: hoy.getMonth() }
  anio.value = base.a; mes.value = base.m
  // Vacío: la lista de años se centra unos 25 años atrás (fechas de nacimiento)
  if (!elegida.value && limite.value) anio.value = base.a - 25
  vista.value = elegida.value ? 'dias' : 'anios'
  abierto.value = true
}
function cerrar() { abierto.value = false }

// Días del mes en una cuadrícula que empieza el lunes
const celdas = computed(() => {
  const primero = (new Date(anio.value, mes.value, 1).getDay() + 6) % 7
  const total = new Date(anio.value, mes.value + 1, 0).getDate()
  return [...Array(primero).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)]
})
const fueraDeLimite = (a, m, d) => {
  const l = limite.value
  if (!l) return false
  return a > l.a || (a === l.a && (m > l.m || (m === l.m && d > l.d)))
}
const esHoy = d => d === hoy.getDate() && mes.value === hoy.getMonth() && anio.value === hoy.getFullYear()
const esElegido = d => elegida.value && elegida.value.d === d && elegida.value.m === mes.value && elegida.value.a === anio.value

function moverMes(n) {
  const f = new Date(anio.value, mes.value + n, 1)
  anio.value = f.getFullYear(); mes.value = f.getMonth()
}
const puedeAvanzar = computed(() => !limite.value || anio.value < limite.value.a || (anio.value === limite.value.a && mes.value < limite.value.m))

function elegirDia(d) {
  if (!d || fueraDeLimite(anio.value, mes.value, d)) return
  emit('update:modelValue', aTexto(anio.value, mes.value, d))
  cerrar()
}
function elegirMes(m) { mes.value = m; vista.value = 'dias' }
function elegirAnio(a) { anio.value = a; vista.value = 'meses' }
function borrar() { emit('update:modelValue', ''); cerrar() }

// Años: del límite (o el actual) hacia atrás 100 años; el elegido queda a la vista
const anios = computed(() => {
  const tope = limite.value?.a || hoy.getFullYear() + 10
  return Array.from({ length: 101 }, (_, i) => tope - i)
})
const listaAnios = ref(null)
watch(vista, v => {
  if (v !== 'anios') return
  nextTick(() => listaAnios.value?.querySelector('.on')?.scrollIntoView({ block: 'center' }))
})
watch(abierto, v => { if (v && vista.value === 'anios') nextTick(() => listaAnios.value?.querySelector('.on')?.scrollIntoView({ block: 'center' })) })

const alTeclear = e => { if (e.key === 'Escape' && abierto.value) { e.stopPropagation(); cerrar() } }
onMounted(() => window.addEventListener('keydown', alTeclear, true))
onUnmounted(() => window.removeEventListener('keydown', alTeclear, true))
</script>

<template>
  <div class="fecha">
    <button type="button" class="input fecha__campo" :class="{ vacio: !mostrar }" :aria-label="aria" @click="abrir">
      <span>{{ mostrar || placeholder }}</span>
      <Icono nombre="calendario" :tam="17" />
    </button>

    <Teleport to="body">
      <Transition name="velo">
        <div v-if="abierto" class="velo" @click.self="cerrar">
          <div class="hoja cal" role="dialog" aria-modal="true" :aria-label="aria">
            <!-- Cabecera: mes y año (tocables) y flechas -->
            <div class="cal__cab">
              <button v-if="vista === 'dias'" type="button" class="cal__titulo" @click="vista = 'meses'">{{ cap(MESES[mes]) }} <b>{{ anio }}</b> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg></button>
              <button v-else-if="vista === 'meses'" type="button" class="cal__titulo" @click="vista = 'anios'"><b>{{ anio }}</b> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg></button>
              <span v-else class="cal__titulo cal__titulo--fijo">Elige el año</span>
              <div v-if="vista === 'dias'" class="cal__flechas">
                <button type="button" aria-label="Mes anterior" @click="moverMes(-1)"><Icono nombre="izq" :tam="18" /></button>
                <button type="button" aria-label="Mes siguiente" :disabled="!puedeAvanzar" @click="moverMes(1)"><Icono nombre="der" :tam="18" /></button>
              </div>
            </div>

            <!-- Días -->
            <div v-if="vista === 'dias'" class="cal__dias">
              <span v-for="d in DIAS" :key="d" class="cal__sem">{{ d }}</span>
              <template v-for="(d, i) in celdas" :key="i">
                <span v-if="!d"></span>
                <button v-else type="button" class="cal__dia" :class="{ on: esElegido(d), hoy: esHoy(d) }" :disabled="fueraDeLimite(anio, mes, d)" @click="elegirDia(d)">{{ d }}</button>
              </template>
            </div>

            <!-- Meses -->
            <div v-else-if="vista === 'meses'" class="cal__rejilla">
              <button v-for="(m, i) in MESES" :key="m" type="button" class="cal__op" :class="{ on: i === mes }" :disabled="!!limite && (anio > limite.a || (anio === limite.a && i > limite.m))" @click="elegirMes(i)">{{ cap(m).slice(0, 3) }}</button>
            </div>

            <!-- Años -->
            <div v-else ref="listaAnios" class="cal__rejilla cal__rejilla--anios">
              <button v-for="a in anios" :key="a" type="button" class="cal__op" :class="{ on: a === anio }" @click="elegirAnio(a)">{{ a }}</button>
            </div>

            <div class="cal__pie">
              <button type="button" class="cal__borrar" @click="borrar">Borrar</button>
              <button type="button" class="cal__listo" @click="cerrar">Cerrar</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.fecha__campo { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; text-align: left; cursor: pointer; }
.fecha__campo span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fecha__campo.vacio span { color: var(--suave); }
.fecha__campo svg { flex: none; color: var(--suave); }

.cal { max-width: 340px; width: 100%; padding: 18px; display: grid; gap: 12px; }
.cal__cab { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.cal__titulo { display: inline-flex; align-items: center; gap: 6px; padding: 6px 8px; margin-left: -8px; border: 0; border-radius: 10px; background: none; font: inherit; font-size: 17px; font-weight: 700; color: var(--tinta); cursor: pointer; }
.cal__titulo b { color: var(--primario-700); }
.cal__titulo svg { color: var(--suave); }
.cal__titulo:hover { background: var(--primario-50); }
.cal__titulo--fijo { cursor: default; }
.cal__titulo--fijo:hover { background: none; }
.cal__flechas { display: flex; gap: 4px; }
.cal__flechas button { width: 36px; height: 36px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--tinta); display: grid; place-items: center; cursor: pointer; }
.cal__flechas button:hover:not(:disabled) { background: var(--primario-50); color: var(--primario-700); }
.cal__flechas button:disabled { opacity: .35; cursor: default; }

.cal__dias { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.cal__sem { text-align: center; font-size: 12px; font-weight: 700; color: var(--suave); padding-bottom: 4px; }
.cal__dia { aspect-ratio: 1; border: 0; border-radius: 50%; background: none; font: inherit; font-size: 14.5px; font-weight: 500; color: var(--tinta); cursor: pointer; }
.cal__dia:hover:not(:disabled):not(.on) { background: var(--primario-50); color: var(--primario-700); }
.cal__dia.hoy { box-shadow: inset 0 0 0 1.5px var(--primario-200); color: var(--primario-700); font-weight: 700; }
.cal__dia.on { background: var(--primario); color: #fff; font-weight: 700; box-shadow: 0 6px 14px -6px rgba(97, 20, 240, .6); }
.cal__dia:disabled { color: #c9c5d6; cursor: default; }

.cal__rejilla { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.cal__rejilla--anios { grid-template-columns: repeat(4, 1fr); max-height: 260px; overflow-y: auto; overscroll-behavior: contain; padding-right: 2px; }
.cal__op { height: 44px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; font: inherit; font-size: 14.5px; font-weight: 600; color: var(--tinta); cursor: pointer; }
.cal__op:hover:not(:disabled):not(.on) { border-color: var(--primario-200); background: var(--primario-50); }
.cal__op.on { background: var(--primario); border-color: var(--primario); color: #fff; }
.cal__op:disabled { color: #c9c5d6; cursor: default; }

.cal__pie { display: flex; justify-content: space-between; align-items: center; padding-top: 4px; border-top: 1px solid var(--linea-suave); }
.cal__borrar, .cal__listo { border: 0; background: none; font: inherit; font-weight: 700; font-size: 14.5px; padding: 8px 4px; cursor: pointer; }
.cal__borrar { color: var(--suave); }
.cal__listo { color: var(--primario-700); }
</style>
