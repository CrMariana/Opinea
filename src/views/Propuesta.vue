<script setup>
// Propuesta B para comparar con el inicio (/): logo de Opinea y un solo botón morado «Opina Ahora»,
// que abre «¿Qué quieres calificar?» (buscar o crear). Sin buscador aparte. Ruta interna, fuera del menú.
import { computed } from 'vue'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import { TENDENCIAS } from '../data/tendencias.js'
import { resumen, abrirCalificar, negocioPorId } from '../store.js'

const tendencias = computed(() => TENDENCIAS.map(t => ({ ...t, n: negocioPorId(t.id) })).filter(t => t.n))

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
        <!-- Un solo botón: abre el buscador de «¿Qué quieres calificar?» (buscar o crear) -->
        <button class="btn btn-primario hero__cta" @click="abrirCalificar()"><img src="/logo-icono.svg" alt="" class="hero__icono" width="22" height="22" /> Opina ahora</button>
      </div>
    </section>

    <section class="seccion" style="padding-top:12px">
      <div class="contenedor">
        <h2 class="titulo"><Icono nombre="tendencia" :tam="20" /> TENDENCIAS</h2>
        <ol class="tend">
          <li v-for="(t, k) in tendencias" :key="t.id" class="tend__item">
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
          <TarjetaOpinion v-for="{ o, n } in recientes" :key="o.id" :opinion="o" :sobre="n" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero { padding: 64px 0 36px; text-align: center; }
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
