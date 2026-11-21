<script setup>
// Inicio (propuesta A): título "Opina de todo.", botón Calificar y buscador.
// La propuesta B (logo + un solo botón «Opina Ahora») está en /propuesta para comparar.
import { computed } from 'vue'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import Buscador from '../components/Buscador.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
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

// Lo último que opinó la gente sobre las tendencias
const recientes = computed(() => tendencias.value
  .flatMap(({ n }) => n.resenas.slice(0, 2).map(o => ({ o, n })))
  .sort((a, b) => b.o.fecha.localeCompare(a.o.fecha)).slice(0, 8))
</script>

<template>
  <div>
    <section class="hero">
      <div class="contenedor hero__in">
        <img src="/logo.svg" alt="Opinea" class="hero__logo" width="260" height="58" />
        <p class="hero__sub">Tu opinión ayuda a otros</p>
        <button class="btn btn-primario hero__cta" @click="abrirCalificar()"><Icono nombre="estrella" :tam="20" /> Calificar</button>
        <div class="hero__buscar"><Buscador placeholder="O busca lo que otros opinan…" /></div>
      </div>
    </section>

    <section class="seccion" style="padding-top:12px">
      <div class="contenedor">
        <div class="titulo-fila">
          <h2 class="titulo"><Icono nombre="tendencia" :tam="20" /> TENDENCIAS</h2>
          <button class="ubi" :class="{ on: etiquetaUbicacion }" @click="pedirUbicacion"><Icono nombre="ubicacion" :tam="15" /> {{ etiquetaUbicacion || 'Ubicación' }}</button>
        </div>
        <p v-if="ciudadActual" class="sub-tend">Lo más opinado en {{ etiquetaUbicacion }}</p>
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

    <section class="seccion" style="padding-top:12px">
      <div class="contenedor">
        <h2 class="titulo">Lo que opina la gente</h2>
        <div class="carrusel">
          <TarjetaOpinion v-for="{ o, n } in recientes" :key="o.id" :opinion="o" :sobre="n" compacta />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero { padding: 64px 0 36px; text-align: center; }
.hero__in { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; }
.hero h1 { font-size: clamp(38px, 6.4vw, 68px); font-weight: 800; letter-spacing: -.035em; line-height: 1.05; margin-bottom: 14px; }
.hero__sub { font-size: 18px; color: var(--suave); margin-bottom: 26px; }
.hero__logo { height: clamp(44px, 6vw, 60px); width: auto; margin-bottom: 14px; }
.hero__rota { color: var(--primario); }
.hero__cta { height: 56px; padding: 0 40px; border-radius: 16px; font-size: 18px; box-shadow: 0 10px 24px -14px rgba(97, 20, 240, .6); }
.hero__buscar { width: 100%; max-width: 520px; margin-top: 18px; text-align: left; }

/* Entrada animada: cada bloque sube y aparece en secuencia */
@keyframes subir { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
.hero__in > * { animation: subir .7s cubic-bezier(.2, .8, .2, 1) both; }
.hero h1 { animation-delay: .05s; }
.hero__sub { animation-delay: .15s; }
.hero__cta { animation-delay: .27s; }
.hero__buscar { animation-delay: .38s; }
@media (prefers-reduced-motion: reduce) { .hero__in > * { animation: none; } }

.titulo { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; margin-bottom: 12px; }
.titulo svg { color: var(--primario); }
.titulo-fila { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.titulo-fila .titulo { margin-bottom: 0; }
.ubi { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--tinta); font-weight: 700; font-size: 13.5px; cursor: pointer; max-width: 200px; }
.ubi svg { flex: none; color: var(--primario); }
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
  .hero h1 { margin-bottom: 10px; }
  .hero__sub { font-size: 16px; margin-bottom: 20px; }
  .hero__cta { width: 100%; }
}
</style>
