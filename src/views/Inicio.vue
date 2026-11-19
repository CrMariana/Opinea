<script setup>
// Inicio (pedido del CEO): el botón de calificar arriba, hablar del concepto ("Tu opinión ayuda a otros")
// y no de lugares, y sin categorías sugeridas: solo tendencias de actualidad.
// Más limpio: tendencias en una sola lista, sin tarjetas sueltas ni banners extra.
import { computed } from 'vue'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import Buscador from '../components/Buscador.vue'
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
        <span class="hero__pill">Tu opinión es importante</span>
        <h1>Opina de <span class="hero__rota">todo.</span></h1>
        <p class="hero__sub">Tu opinión ayuda a otros</p>
        <button class="btn btn-primario hero__cta" @click="abrirCalificar()"><Icono nombre="estrella" :tam="20" /> Calificar</button>
        <div class="hero__buscar"><Buscador placeholder="O busca lo que otros opinan…" /></div>
      </div>
    </section>

    <section class="seccion" style="padding-top:12px">
      <div class="contenedor">
        <h2 class="titulo"><Icono nombre="tendencia" :tam="20" /> Tendencias</h2>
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
            <button class="tend__op" :aria-label="`Calificar ${t.n.nombre}`" @click="abrirCalificar(t.id)"><Icono nombre="estrella" :tam="15" /><span>Opinar</span></button>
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
.hero__pill { display: inline-block; padding: 6px 14px; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-size: 14px; font-weight: 600; margin-bottom: 18px; }
.hero h1 { font-size: clamp(38px, 6.4vw, 68px); font-weight: 800; letter-spacing: -.035em; line-height: 1.05; margin-bottom: 14px; }
.hero__sub { font-size: 18px; color: var(--suave); margin-bottom: 26px; }
.hero__rota { color: var(--primario); }

/* Entrada animada: cada bloque sube y aparece en secuencia */
@keyframes subir { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
.hero__in > * { animation: subir .7s cubic-bezier(.2, .8, .2, 1) both; }
.hero__pill { animation-delay: .05s; }
.hero h1 { animation-delay: .15s; }
.hero__sub { animation-delay: .27s; }
.hero__cta { animation-delay: .38s; }
.hero__buscar { animation-delay: .5s; }
.hero__rota { display: inline-block; animation: latido 2.6s ease-in-out 1.2s infinite; }
@keyframes latido { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.04); } }
@media (prefers-reduced-motion: reduce) { .hero__in > *, .hero__rota { animation: none; } }
.hero__cta { height: 56px; padding: 0 40px; border-radius: 16px; font-size: 18px; box-shadow: 0 10px 24px -14px rgba(97, 20, 240, .6); }
.hero__buscar { width: 100%; max-width: 520px; margin-top: 18px; text-align: left; }

.titulo { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; margin-bottom: 12px; }
.titulo svg { color: var(--primario); }

/* Tendencias: una sola lista blanca, con separadores finos */
.tend { list-style: none; margin: 0; padding: 4px 0; background: #fff; border-radius: 18px; box-shadow: var(--sombra-sm); }
.tend__item { display: flex; align-items: center; padding-right: 12px; }
.tend__item + .tend__item { border-top: 1px solid var(--linea-suave); }
.tend__link { flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; padding: 14px 10px 14px 18px; }
.tend__link:hover strong { color: var(--primario-700); }
.tend__n { flex: none; width: 22px; font-size: 15px; font-weight: 700; color: var(--tenue); text-align: center; }
.tend__t { flex: 1; min-width: 0; display: grid; gap: 2px; }
.tend__t strong { font-size: 15.5px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend__t small { font-size: 13px; color: var(--suave); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend__t b { font-weight: 600; color: var(--primario-700); }
.tend__op { flex: none; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border: 0; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-weight: 600; font-size: 13.5px; cursor: pointer; }
.tend__op:hover { background: var(--primario-100); }

.carrusel { grid-auto-columns: minmax(290px, 1fr); }

@media (max-width: 640px) {
  .hero { padding: 32px 0 24px; }
  .hero h1 { margin-bottom: 10px; }
  .hero__sub { font-size: 16px; margin-bottom: 20px; }
  .hero__cta { width: 100%; }
}
</style>
