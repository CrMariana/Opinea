<script setup>
// Pre-permiso: explicamos para qué usamos la ubicación ANTES de que el navegador la pida. Versión corta y liviana.
// «Elegir manualmente»: tres listas desplegables (departamento, provincia y distrito), con los mismos lugares que el selector de la cabecera.
import { ref, computed } from 'vue'
import Icono from './Icono.vue'
import { estado, pedirUbicacion, elegirUbicacion, avisar } from '../store.js'
import { DEPARTAMENTOS, etiquetaUbicacion } from '../data/ubicaciones.js'

const emit = defineEmits(['cerrar'])
const paso = ref('pregunta') // pregunta | cargando | manual
const depto = ref('')
const provincia = ref('')
const distrito = ref('')
const deptoSel = computed(() => DEPARTAMENTOS.find(d => d.nombre === depto.value) || null)
const provSel = computed(() => deptoSel.value?.provincias.find(p => p.nombre === provincia.value) || null)
function alCambiarDepto() { distrito.value = ''; provincia.value = deptoSel.value?.provincias.length === 1 ? deptoSel.value.provincias[0].nombre : '' }

async function permitir() {
  paso.value = 'cargando'
  const ok = await pedirUbicacion()
  if (ok) { avisar(`Estás en ${estado.ubicacion.etiqueta || estado.ubicacion.ciudad}. Te mostramos lo más opinado aquí`); emit('cerrar') }
  else paso.value = 'manual'
}
function despues() { estado.permisoUbicacion = 'despues'; emit('cerrar') }
function guardar() {
  const d = deptoSel.value
  if (!d) return
  const prov = d.provincias.length > 1 ? provincia.value : ''
  const etiqueta = etiquetaUbicacion({ departamento: d.nombre, provincia: prov, distrito: distrito.value })
  elegirUbicacion({ ciudad: d.ciudad, departamento: d.nombre, provincia: provincia.value, distrito: distrito.value, etiqueta })
  avisar(`Mostrando lo más opinado en ${etiqueta}`)
  emit('cerrar')
}
</script>

<template>
  <div class="velo" @click.self="despues">
    <div class="hoja ub" role="dialog" aria-modal="true" aria-labelledby="ubTitulo">
      <template v-if="paso !== 'manual'">
        <span class="ub__pin" aria-hidden="true"><Icono nombre="ubicacion" :tam="26" /></span>
        <h2 id="ubTitulo">Opiniones cerca de ti</h2>
        <p class="ub__txt">Activa tu ubicación para ver lo más opinado de tu zona. Nunca la publicamos.</p>
        <button class="btn btn-primario btn-bloque" :disabled="paso === 'cargando'" @click="permitir">
          {{ paso === 'cargando' ? 'Obteniendo ubicación…' : 'Permitir ubicación' }}
        </button>
        <button class="btn btn-claro btn-bloque" @click="paso = 'manual'">Elegir manualmente</button>
        <button class="ub__luego" @click="despues">Ahora no</button>
      </template>

      <template v-else>
        <h2 id="ubTitulo">¿Dónde estás?</h2>
        <p class="ub__txt">{{ estado.permisoUbicacion === 'denegado' ? 'No pudimos obtener tu ubicación. ' : '' }}Elige tu departamento y, si quieres, tu provincia y distrito.</p>
        <label class="ub__campo">Departamento
          <select v-model="depto" class="input" @change="alCambiarDepto">
            <option value="" disabled>Elige tu departamento</option>
            <option v-for="d in DEPARTAMENTOS" :key="d.nombre" :value="d.nombre">{{ d.nombre }}</option>
          </select>
        </label>
        <label v-if="!deptoSel || deptoSel.provincias.length > 1" class="ub__campo"><span>Provincia <small>(opcional)</small></span>
          <select v-model="provincia" class="input" :disabled="!deptoSel" @change="distrito = ''">
            <option value="">{{ deptoSel ? 'Todo ' + deptoSel.nombre : 'Primero elige el departamento' }}</option>
            <option v-for="p in deptoSel?.provincias || []" :key="p.nombre" :value="p.nombre">{{ p.nombre }}</option>
          </select>
        </label>
        <label class="ub__campo"><span>Distrito <small>(opcional)</small></span>
          <select v-model="distrito" class="input" :disabled="!provSel">
            <option value="">{{ provSel ? 'Todos los distritos' + (deptoSel.provincias.length > 1 ? ' de ' + provSel.nombre : '') : 'Primero elige la provincia' }}</option>
            <option v-for="di in provSel?.distritos || []" :key="di" :value="di">{{ di }}</option>
          </select>
        </label>
        <button class="btn btn-primario btn-bloque" :disabled="!deptoSel" @click="guardar">Ver lo más opinado</button>
        <button class="ub__luego" @click="paso = 'pregunta'">Volver</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ub { text-align: center; max-width: 400px; }
.ub h2 { font-size: 21px; font-weight: 800; margin-bottom: 6px; }
.ub__txt { color: var(--suave); font-size: 14.5px; line-height: 1.45; margin-bottom: 20px; }
.ub__pin { width: 56px; height: 56px; margin: 4px auto 14px; border-radius: 50%; display: grid; place-items: center; color: var(--primario); background: var(--primario-50); }
.btn-bloque + .btn-bloque { margin-top: 8px; }
.ub__luego { margin-top: 4px; border: 0; background: none; color: var(--suave); font-weight: 600; cursor: pointer; padding: 10px; }
.ub__campo { display: grid; gap: 6px; text-align: left; font-size: 13.5px; font-weight: 600; color: var(--suave); margin-bottom: 14px; }
.ub__campo small { font-weight: 500; }
.ub__campo select { width: 100%; color: var(--tinta); font-weight: 500; }
.ub__campo select:disabled { opacity: .6; cursor: not-allowed; }
.ub__campo + .btn { margin-top: 6px; }
</style>
