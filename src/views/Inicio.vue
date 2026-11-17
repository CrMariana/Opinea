<script setup>
// Inicio minimalista: Opinea sirve para opinar de todo (temas, lugares, comidas, ideas…)
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icono from '../components/Icono.vue'
import Buscador from '../components/Buscador.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import InstalarApp from '../components/InstalarApp.vue'
import { TEMAS } from '../data/categorias.js'
import { estado, resumen, abrirCalificar } from '../store.js'

// Titular que rota
const ejemplos = ['el verano.', 'los lunes.', 'el ceviche.', 'tu serie favorita.', 'el tráfico.', 'todo.']
const i = ref(0)
let timer
onMounted(() => { timer = setInterval(() => (i.value = (i.value + 1) % ejemplos.length), 2200) })
onUnmounted(() => clearInterval(timer))

const rapidas = ['Los lunes', 'El verano', 'La pizza con piña', 'Machu Picchu', 'Restaurantes']

// Lo más opinado (todo mezclado, sin encasillar)
const filtro = ref('todo')
const FILTROS = { todo: 'Todo', tema: 'Temas', lugar: 'Lugares' }
const masOpinado = computed(() => estado.negocios
  .filter(n => filtro.value === 'todo' || n.tipo === filtro.value)
  .sort((a, b) => resumen(b).total - resumen(a).total)
  .slice(0, 6))

const recientes = computed(() => estado.negocios
  .flatMap(n => n.resenas.slice(0, 1).map(o => ({ o, n })))
  .sort((a, b) => b.o.fecha.localeCompare(a.o.fecha)).slice(0, 8))

const totalOpiniones = computed(() => estado.negocios.reduce((s, n) => s + resumen(n).total, 0).toLocaleString('es-PE'))
</script>

<template>
  <div>
    <section class="hero">
      <div class="contenedor hero__in aparecer">
        <span class="hero__pill">Tu opinión es importante</span>
        <h1>Opina de <br class="solo-movil" /><Transition name="giro" mode="out-in"><span :key="i" class="hero__rota">{{ ejemplos[i] }}</span></Transition></h1>
        <p class="hero__sub">Del verano a los lunes, de un restaurante a una idea. {{ totalOpiniones }} opiniones y contando.</p>
        <div class="hero__buscar"><Buscador grande placeholder="¿De qué quieres opinar?" /></div>
        <div class="hero__rapidas">
          <RouterLink v-for="t in rapidas" :key="t" :to="{ path: '/buscar', query: { q: t } }" class="chip">{{ t }}</RouterLink>
        </div>
      </div>
    </section>

    <!-- Explora sin encasillar: temas y, como uno más, lugares -->
    <section class="seccion" style="padding-top:4px">
      <div class="contenedor">
        <div class="temas">
          <RouterLink v-for="c in TEMAS" :key="c.id" :to="{ path: '/buscar', query: { cat: c.id } }" class="tema">
            <Icono :nombre="c.icono" :tam="22" /><span>{{ c.nombre }}</span>
          </RouterLink>
          <RouterLink to="/categorias#lugares" class="tema"><Icono nombre="ubicacion" :tam="22" /><span>Lugares</span></RouterLink>
        </div>
      </div>
    </section>

    <section class="seccion" style="padding-top:0">
      <div class="contenedor">
        <div class="cab">
          <h2>Lo más opinado</h2>
          <div class="chips">
            <button v-for="(t, k) in FILTROS" :key="k" class="chip" :class="{ activo: filtro === k }" @click="filtro = k">{{ t }}</button>
          </div>
        </div>
        <TransitionGroup name="pagina" tag="div" class="rejilla">
          <TarjetaNegocio v-for="n in masOpinado" :key="n.id" :negocio="n" modo="lista" />
        </TransitionGroup>
        <RouterLink to="/buscar" class="enlace ver">Ver todo <Icono nombre="der" :tam="16" /></RouterLink>
      </div>
    </section>

    <section class="seccion" style="padding-top:0">
      <div class="contenedor">
        <div class="cab"><h2>Opiniones recientes</h2></div>
        <div class="carrusel">
          <TarjetaOpinion v-for="{ o, n } in recientes" :key="o.id" :opinion="o" :sobre="n" />
        </div>
      </div>
    </section>

    <section class="seccion" style="padding-top:0">
      <div class="contenedor cta">
        <div>
          <h2>¿Qué opinas tú?</h2>
          <p>De lo que sea: un lugar, una comida, un día de la semana.</p>
        </div>
        <button class="btn btn-primario btn-lg" @click="abrirCalificar()"><Icono nombre="estrella" :tam="18" /> Opinar ahora</button>
      </div>
    </section>

    <section class="seccion" style="padding-top:0">
      <div class="contenedor"><InstalarApp variante="tarjeta" /></div>
    </section>
  </div>
</template>

<style scoped>
.hero { padding: 64px 0 30px; text-align: center; }
.hero__in { display: grid; justify-items: center; }
.hero__pill { display: inline-block; padding: 6px 14px; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-size: 14px; font-weight: 600; margin-bottom: 18px; }
.hero h1 { font-size: clamp(38px, 6.4vw, 68px); font-weight: 800; letter-spacing: -.035em; line-height: 1.05; }
.hero__rota { display: inline-block; color: var(--primario); }
.giro-enter-active, .giro-leave-active { transition: opacity .25s ease, transform .25s ease; }
.giro-enter-from { opacity: 0; transform: translateY(16px); }
.giro-leave-to { opacity: 0; transform: translateY(-16px); }
.hero__sub { font-size: 18px; color: var(--suave); margin: 16px 0 26px; max-width: 46ch; }
.hero__buscar { width: 100%; max-width: 640px; text-align: left; }
.hero__rapidas { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 16px; }

.temas { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.tema { display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 18px; border-radius: 14px; background: #fff; font-weight: 600; font-size: 15px; color: var(--tinta); transition: box-shadow .2s ease, color .2s ease; }
.tema svg { color: var(--primario); }
.tema:hover { box-shadow: var(--sombra-md); }

.cab { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.cab h2 { font-size: 22px; font-weight: 800; }
.rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 12px; }
.ver { margin-top: 14px; }
.carrusel { grid-auto-columns: minmax(290px, 1fr); }
.cta { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 26px 28px; border-radius: 18px; background: #fff; }
.cta h2 { font-size: 24px; font-weight: 800; }
.cta p { color: var(--suave); margin-top: 4px; }

@media (max-width: 640px) {
  .hero { padding: 32px 0 18px; }
  .hero__sub { font-size: 16px; margin: 12px 0 20px; }
  .temas { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; scrollbar-width: none; margin: 0 -20px; padding: 2px 20px 6px; }
  .tema { flex: none; height: 46px; padding: 0 14px; font-size: 14px; }
  .rejilla { grid-template-columns: 1fr; }
  .cta { flex-direction: column; align-items: stretch; text-align: center; padding: 22px; }
}
</style>
