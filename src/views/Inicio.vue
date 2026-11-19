<script setup>
// Inicio (pedido del CEO): el botón de calificar arriba, hablar del concepto ("Tu opinión ayuda a otros")
// y no de lugares, y sin categorías sugeridas: solo tendencias de actualidad.
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import Buscador from '../components/Buscador.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import InstalarApp from '../components/InstalarApp.vue'
import { TENDENCIAS } from '../data/tendencias.js'
import { estado, resumen, abrirCalificar, negocioPorId } from '../store.js'

// Titular que rota
const ejemplos = ['el verano.', 'los lunes.', 'el ceviche.', 'tu serie favorita.', 'el tráfico.', 'todo.']
const i = ref(0)
let timer
onMounted(() => { timer = setInterval(() => (i.value = (i.value + 1) % ejemplos.length), 2200) })
onUnmounted(() => clearInterval(timer))

const tendencias = computed(() => TENDENCIAS.map(t => ({ ...t, n: negocioPorId(t.id) })).filter(t => t.n))

// Lo último que opinó la gente sobre las tendencias
const recientes = computed(() => tendencias.value
  .flatMap(({ n }) => n.resenas.slice(0, 2).map(o => ({ o, n })))
  .sort((a, b) => b.o.fecha.localeCompare(a.o.fecha)).slice(0, 8))

const totalOpiniones = computed(() => estado.negocios.reduce((s, n) => s + resumen(n).total, 0).toLocaleString('es-PE'))
</script>

<template>
  <div>
    <section class="hero">
      <div class="contenedor hero__in aparecer">
        <span class="hero__pill">Tu opinión es importante</span>
        <h1>Opina de <br class="solo-movil" /><Transition name="giro" mode="out-in"><span :key="i" class="hero__rota">{{ ejemplos[i] }}</span></Transition></h1>
        <p class="hero__sub">Tu opinión ayuda a otros a decidir mejor. {{ totalOpiniones }} opiniones y contando.</p>
        <button class="btn btn-primario hero__cta" @click="abrirCalificar()"><Icono nombre="estrella" :tam="20" /> Calificar</button>
        <div class="hero__buscar"><Buscador placeholder="O busca lo que otros opinan…" /></div>
      </div>
    </section>

    <section class="seccion" style="padding-top:8px">
      <div class="contenedor">
        <div class="cab">
          <h2><Icono nombre="tendencia" :tam="22" /> Tendencias</h2>
          <p>De lo que todos hablan hoy</p>
        </div>
        <ol class="tend">
          <li v-for="(t, k) in tendencias" :key="t.id" class="tend__item">
            <RouterLink :to="`/negocio/${t.id}`" class="tend__link">
              <span class="tend__n">{{ k + 1 }}</span>
              <span class="tend__t">
                <strong>{{ t.n.nombre }}</strong>
                <small>{{ t.motivo }}</small>
                <small class="tend__hoy">+{{ t.hoy }} opiniones hoy</small>
              </span>
              <span class="tend__nota"><Nota :valor="resumen(t.n).promedio" :decimales="1" tam="sm" /></span>
            </RouterLink>
            <button class="tend__op" :aria-label="`Calificar ${t.n.nombre}`" @click="abrirCalificar(t.id)"><Icono nombre="estrella" :tam="16" /> Opinar</button>
          </li>
        </ol>
      </div>
    </section>

    <section class="seccion" style="padding-top:0">
      <div class="contenedor">
        <div class="cab"><h2>Lo que opina la gente</h2></div>
        <div class="carrusel">
          <TarjetaOpinion v-for="{ o, n } in recientes" :key="o.id" :opinion="o" :sobre="n" />
        </div>
      </div>
    </section>

    <section class="seccion" style="padding-top:0">
      <div class="contenedor"><InstalarApp variante="tarjeta" /></div>
    </section>
  </div>
</template>

<style scoped>
.hero { padding: 64px 0 34px; text-align: center; }
.hero__in { display: grid; justify-items: center; }
.hero__pill { display: inline-block; padding: 6px 14px; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-size: 14px; font-weight: 600; margin-bottom: 18px; }
.hero h1 { font-size: clamp(38px, 6.4vw, 68px); font-weight: 800; letter-spacing: -.035em; line-height: 1.05; }
.hero__rota { display: inline-block; color: var(--primario); }
.giro-enter-active, .giro-leave-active { transition: opacity .25s ease, transform .25s ease; }
.giro-enter-from { opacity: 0; transform: translateY(16px); }
.giro-leave-to { opacity: 0; transform: translateY(-16px); }
.hero__sub { font-size: 18px; color: var(--suave); margin: 16px 0 24px; max-width: 46ch; }
.hero__cta { height: 56px; padding: 0 40px; border-radius: 16px; font-size: 18px; box-shadow: 0 14px 30px -12px rgba(97, 20, 240, .55); }
.hero__buscar { width: 100%; max-width: 520px; margin-top: 18px; text-align: left; }

.cab { display: flex; align-items: baseline; gap: 4px 12px; flex-wrap: wrap; margin-bottom: 14px; }
.cab h2 { display: inline-flex; align-items: center; gap: 8px; font-size: 22px; font-weight: 800; }
.cab h2 svg { color: var(--primario); align-self: center; }
.cab p { color: var(--suave); font-size: 14px; }

.tend { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr)); gap: 10px; }
.tend__item { position: relative; background: #fff; border-radius: 16px; transition: box-shadow .2s ease; }
.tend__item:hover { box-shadow: var(--sombra-md); }
.tend__link { display: flex; align-items: center; gap: 14px; min-height: 96px; padding: 14px 112px 14px 14px; }
.tend__nota { position: absolute; top: 16px; right: 16px; }
.tend__n { flex: none; width: 34px; font-size: 26px; font-weight: 800; color: var(--primario-200); text-align: center; }
.tend__t { flex: 1; min-width: 0; display: grid; gap: 1px; }
.tend__t strong { font-size: 16px; color: var(--tinta); }
.tend__t small { font-size: 13.5px; color: var(--suave); }
.tend__hoy { color: var(--primario-700) !important; font-weight: 600; }
.tend__op { position: absolute; right: 14px; bottom: 14px; display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--primario-100); background: var(--primario-50); color: var(--primario-700); font-weight: 600; font-size: 13px; cursor: pointer; }
.tend__op:hover { border-color: var(--primario-200); }

.carrusel { grid-auto-columns: minmax(290px, 1fr); }

@media (max-width: 640px) {
  .hero { padding: 32px 0 20px; }
  .hero__sub { font-size: 16px; margin: 12px 0 20px; }
  .hero__cta { width: 100%; }
}
</style>
