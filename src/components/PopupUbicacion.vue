<script setup>
// Pre-permiso: explicamos para qué usamos la ubicación ANTES de que el navegador la pida.
// En escritorio es una ventana centrada; en celular, una hoja que sube desde abajo (ver .velo/.hoja en estilos.css).
import { ref } from 'vue'
import Icono from './Icono.vue'
import { estado, pedirUbicacion, elegirCiudad, avisar } from '../store.js'
import { CIUDADES } from '../data/categorias.js'

const emit = defineEmits(['cerrar'])
const paso = ref('pregunta') // pregunta | cargando | ciudad
const ciudad = ref('Lima')

async function permitir() {
  paso.value = 'cargando'
  const ok = await pedirUbicacion()
  if (ok) { avisar(`¡Listo! Te mostramos lo mejor cerca de ti en ${estado.ubicacion.ciudad}`); emit('cerrar') }
  else paso.value = 'ciudad'
}
function despues() { estado.permisoUbicacion = 'despues'; emit('cerrar') }
function guardarCiudad() { elegirCiudad(ciudad.value); avisar(`Mostrando resultados en ${ciudad.value}`); emit('cerrar') }
</script>

<template>
  <div class="velo" @click.self="despues">
    <div class="hoja ub" role="dialog" aria-modal="true" aria-labelledby="ubTitulo">
      <template v-if="paso !== 'ciudad'">
        <div class="ub__ilus" aria-hidden="true">
          <span class="ub__onda"></span><span class="ub__onda o2"></span>
          <span class="ub__pin"><Icono nombre="ubicacion" :tam="34" /></span>
        </div>
        <h2 id="ubTitulo">Descubre lo mejor cerca de ti</h2>
        <p class="ub__txt">Activa tu ubicación para ver hoteles, restaurantes y negocios mejor calificados a tu alrededor, con la distancia exacta.</p>
        <ul class="ub__lista">
          <li><Icono nombre="check" :tam="16" /> Resultados ordenados por cercanía</li>
          <li><Icono nombre="check" :tam="16" /> Recomendaciones de tu ciudad</li>
          <li><Icono nombre="escudo" :tam="16" /> Solo se usa en tu dispositivo, nunca la publicamos</li>
        </ul>
        <button class="btn btn-primario btn-bloque" :disabled="paso === 'cargando'" @click="permitir">
          <Icono nombre="objetivo" :tam="18" /> {{ paso === 'cargando' ? 'Obteniendo ubicación…' : 'Permitir ubicación' }}
        </button>
        <button class="btn btn-fantasma btn-bloque" @click="paso = 'ciudad'">Elegir mi ciudad manualmente</button>
        <button class="ub__luego" @click="despues">Ahora no</button>
      </template>

      <template v-else>
        <h2 id="ubTitulo">¿En qué ciudad estás?</h2>
        <p class="ub__txt">{{ estado.permisoUbicacion === 'denegado' ? 'No pudimos obtener tu ubicación. ' : '' }}Elige tu ciudad y te mostraremos lo mejor de la zona.</p>
        <div class="ub__ciudades">
          <button v-for="c in CIUDADES" :key="c" class="chip" :class="{ activo: ciudad === c }" @click="ciudad = c">{{ c }}</button>
        </div>
        <button class="btn btn-primario btn-bloque" @click="guardarCiudad">Ver resultados en {{ ciudad }}</button>
        <button class="ub__luego" @click="despues">Ahora no</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ub { text-align: center; }
.ub h2 { font-size: 23px; font-weight: 800; margin-bottom: 8px; }
.ub__txt { color: var(--suave); font-size: 15px; margin-bottom: 16px; }
.ub__ilus { position: relative; width: 112px; height: 112px; margin: 4px auto 18px; display: grid; place-items: center; }
.ub__pin { position: relative; z-index: 1; width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; color: #fff; background: var(--degradado); box-shadow: 0 14px 30px -10px rgba(97,20,240,.5); animation: rebote 2.4s ease-in-out infinite; }
.ub__onda { position: absolute; inset: 0; border-radius: 50%; background: var(--primario-100); animation: onda 2.4s ease-out infinite; }
.ub__onda.o2 { animation-delay: 1.2s; }
@keyframes onda { from { transform: scale(.55); opacity: .9; } to { transform: scale(1.15); opacity: 0; } }
@keyframes rebote { 50% { transform: translateY(-5px); } }
.ub__lista { list-style: none; padding: 0; margin: 0 0 20px; display: grid; gap: 8px; text-align: left; background: var(--fondo); border-radius: 12px; padding: 14px 16px; }
.ub__lista li { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--texto); }
.ub__lista svg { color: var(--primario); flex: none; }
.btn-bloque + .btn-bloque { margin-top: 8px; }
.ub__luego { margin-top: 6px; border: 0; background: none; color: var(--suave); font-weight: 600; cursor: pointer; padding: 10px; }
.ub__ciudades { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 20px; }
</style>
