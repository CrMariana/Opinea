<script setup>
// Inicio: logo de Opinea y un solo botón morado «Opina ahora», que abre «¿Qué quieres opinar?» (buscar o crear).
// Sin buscador en la portada. La ubicación va junto a TENDENCIAS.
import { computed } from 'vue'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import { TENDENCIAS } from '../data/tendencias.js'
import { estado, resumen, abrirCalificar, negocioPorId, ciudadActual, etiquetaUbicacion } from '../store.js'

const tendencias = computed(() => TENDENCIAS.map(t => ({ ...t, n: negocioPorId(t.id) })).filter(t => t.n))

// Con una ubicación elegida, la sección muestra lo más opinado en ese lugar
const mostrar = computed(() => ciudadActual.value
  ? estado.negocios.filter(n => n.tipo === 'lugar' && n.ciudad === ciudadActual.value)
    .sort((a, b) => resumen(b).total - resumen(a).total).slice(0, 6).map(n => ({ id: n.id, n }))
  : tendencias.value)
// Abre el selector de ubicación de la cabecera (Perú, departamento, ciudad)
function pedirUbicacion() { window.dispatchEvent(new Event('abrir-ubicacion')) }

</script>

<template>
  <div>
    <section class="hero">
      <div class="contenedor hero__in">
        <img src="/logo.svg" alt="Opinea" class="hero__logo" width="260" height="58" />
        <!-- Un solo botón: abre el buscador de «¿Qué quieres calificar?» (buscar o crear) -->
        <button class="btn btn-primario hero__cta" @click="abrirCalificar()"><img src="/logo-icono.svg" alt="" class="hero__icono" width="22" height="22" /> Opina ahora</button>
      </div>
    </section>

    <section class="seccion tend-sec">
      <div class="contenedor">
        <div class="titulo-fila">
          <h2 class="titulo"><Icono nombre="tendencia" :tam="20" /> Tendencias<span class="coma">,</span></h2>
          <button class="ubi-link" title="Cambiar ubicación" @click="pedirUbicacion"><Icono nombre="ubicacion" :tam="14" /> {{ etiquetaUbicacion || 'Elegir ubicación' }} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg></button>
        </div>
        <ol class="tend">
          <li v-for="(t, k) in mostrar" :key="t.id" class="tend__item">
            <RouterLink :to="`/negocio/${t.id}`" class="tend__link">
              <span class="tend__n">{{ k + 1 }}</span>
              <span class="tend__t">
                <strong>{{ t.n.nombre }}</strong>
                <small><b>{{ resumen(t.n).total.toLocaleString('es-PE') }}</b> opiniones</small>
              </span>
              <Nota :valor="resumen(t.n).promedio" :decimales="1" tam="sm" />
            </RouterLink>
          </li>
        </ol>
      </div>
    </section>

  </div>
</template>

<style scoped>
.hero { padding: 64px 0 36px; text-align: center; }
/* Tendencias más abajo, con aire respecto al botón */
.tend-sec { padding-top: 36px; }
@media (max-width: 640px) { .tend-sec { padding-top: 32px; } }
.hero__in { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; }
.hero__logo { height: clamp(44px, 6vw, 60px); width: auto; margin-bottom: 26px; }
.hero__icono { filter: brightness(0) invert(1); }

/* Entrada animada: cada bloque sube y aparece en secuencia */
@keyframes subir { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
.hero__in > * { animation: subir .7s cubic-bezier(.2, .8, .2, 1) both; }
.hero__logo { animation-delay: .05s; }
.hero__cta { animation-delay: .2s; }
@media (prefers-reduced-motion: reduce) { .hero__in > * { animation: none; } }
.hero__cta { height: 56px; padding: 0 40px; border-radius: 16px; font-size: 18px; box-shadow: 0 10px 24px -14px rgba(97, 20, 240, .6); }
.hero__buscar { width: 100%; max-width: 520px; margin-top: 18px; text-align: left; }

.titulo { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; margin-bottom: 12px; }
.titulo svg { color: var(--primario); }
.titulo-fila { display: flex; align-items: baseline; justify-content: flex-start; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
.coma { margin-left: -4px; color: var(--suave); font-weight: 800; }
.titulo-fila .titulo { margin-bottom: 0; }
.ubi { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--tinta); font-weight: 700; font-size: 13.5px; cursor: pointer; max-width: 200px; }
.ubi svg { flex: none; color: var(--primario); }
/* Ubicación como texto subrayado: se ve que se puede tocar para cambiarla */
.ubi-link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: var(--primario-700); font-weight: 600; font-size: 15px; cursor: pointer; }
.ubi.on { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.sub-tend { color: var(--suave); font-size: 13.5px; margin: -4px 0 10px; }

/* Tendencias: una sola lista blanca, con separadores finos */
.tend { list-style: none; margin: 0; padding: 4px 0; background: #fff; border-radius: 18px; box-shadow: var(--sombra-sm); }
.tend__item { display: flex; align-items: center; }
.tend__item + .tend__item { border-top: 1px solid var(--linea-suave); }
.tend__link { flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; padding: 14px 18px; }
.tend__link:hover strong { color: var(--primario-700); }
.tend__n { flex: none; width: 22px; font-size: 15px; font-weight: 700; color: var(--tenue); text-align: center; }
.tend__t { flex: 1; min-width: 0; display: grid; gap: 2px; }
.tend__t strong { font-size: 15.5px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend__t small { font-size: 13px; color: var(--suave); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend__t b { font-weight: 600; color: var(--primario-700); }

.carrusel { grid-auto-columns: minmax(290px, 1fr); }

@media (max-width: 640px) {
  .hero { padding: 32px 0 24px; }
  .hero__cta { width: 100%; }
}
</style>
