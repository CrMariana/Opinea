<script setup>
// Inicio minimalista: un mensaje claro, el buscador como protagonista y pocas secciones (todas en carrusel).
import { ref, computed } from 'vue'
import Icono from '../components/Icono.vue'
import Buscador from '../components/Buscador.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import Estrellas from '../components/Estrellas.vue'
import InstalarApp from '../components/InstalarApp.vue'
import { CATEGORIAS, categoriaPorId } from '../data/categorias.js'
import { estado, resumen, ciudadActual } from '../store.js'

const rapidas = [
  { t: 'Hoteles', q: 'hotel' }, { t: 'Cevicherías', q: 'cevicheria' }, { t: 'Pollo a la brasa', q: 'pollo a la brasa' },
  { t: 'Dentistas', q: 'dentista' }, { t: 'Spa', q: 'spa' }
]

const pestanas = ['hospedaje', 'restaurantes', 'cafes', 'salud']
const pestana = ref('hospedaje')
const destacados = computed(() => {
  const ciudad = ciudadActual.value
  return estado.negocios
    .filter(n => n.categoria === pestana.value)
    .sort((a, b) => (ciudad ? (b.ciudad === ciudad) - (a.ciudad === ciudad) : 0) || resumen(b).promedio - resumen(a).promedio)
    .slice(0, 8)
})

const recientes = computed(() => estado.negocios
  .flatMap(n => n.resenas.filter(r => r.estrellas >= 4).slice(0, 1).map(r => ({ r, n })))
  .sort((a, b) => b.r.fecha.localeCompare(a.r.fecha)).slice(0, 8))

const opiniones = computed(() => estado.negocios.reduce((s, n) => s + resumen(n).total, 0).toLocaleString('es-PE'))
const hace = iso => { const d = Math.round((Date.now() - new Date(iso)) / 864e5); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días` }
</script>

<template>
  <div>
    <!-- Portada -->
    <section class="hero">
      <div class="contenedor hero__in aparecer">
        <span class="hero__pill"><Icono nombre="estrella" :tam="14" :relleno="true" /> {{ opiniones }} opiniones reales</span>
        <h1>Encuentra lugares <span>buenos de verdad</span></h1>
        <p class="hero__sub">Opiniones de personas como tú sobre hoteles, restaurantes, clínicas y más.</p>
        <div class="hero__buscar"><Buscador grande placeholder="¿Qué buscas? Ej. hotel, ceviche, dentista" /></div>
        <div class="hero__rapidas">
          <RouterLink v-for="x in rapidas" :key="x.q" :to="{ path: '/buscar', query: { q: x.q } }" class="chip">{{ x.t }}</RouterLink>
        </div>
      </div>
    </section>

    <!-- Rubros -->
    <section class="seccion" style="padding-top:8px">
      <div class="contenedor">
        <div class="rubros">
          <RouterLink v-for="c in CATEGORIAS" :key="c.id" :to="{ path: '/buscar', query: { cat: c.id } }" class="rubro" :style="{ '--c': c.color }">
            <span class="rubro__ic"><Icono :nombre="c.icono" :tam="24" /></span>
            <span class="rubro__n">{{ c.nombre }}</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Mejor calificados -->
    <section class="seccion" style="padding-top:0">
      <div class="contenedor">
        <div class="seccion-titulo">
          <div>
            <h2>Mejor calificados</h2>
            <p><Icono nombre="ubicacion" :tam="14" /> {{ ciudadActual ? 'Cerca de ti, en ' + ciudadActual : 'En todo el Perú' }}</p>
          </div>
          <RouterLink :to="{ path: '/buscar', query: { cat: pestana } }" class="enlace">Ver todos <Icono nombre="der" :tam="16" /></RouterLink>
        </div>
        <div class="chips" style="margin-bottom:14px">
          <button v-for="p in pestanas" :key="p" class="chip" :class="{ activo: pestana === p }" @click="pestana = p">{{ categoriaPorId[p].nombre }}</button>
        </div>
        <div class="carrusel"><TarjetaNegocio v-for="n in destacados" :key="n.id" :negocio="n" /></div>
      </div>
    </section>

    <!-- Opiniones recientes -->
    <section class="seccion" style="padding-top:0">
      <div class="contenedor">
        <div class="seccion-titulo"><div><h2>Opiniones recientes</h2><p>Lo que la comunidad está diciendo.</p></div></div>
        <div class="carrusel">
          <RouterLink v-for="{ r, n } in recientes" :key="r.id" :to="`/negocio/${n.id}`" class="op tarjeta">
            <Estrellas :valor="r.estrellas" :tam="15" />
            <p class="op__txt">“{{ r.texto }}”</p>
            <div class="op__pie">
              <span class="op__av" :style="{ background: r.color }">{{ r.autor[0] }}</span>
              <span><strong>{{ r.autor }}</strong><small>{{ n.nombre }} · {{ hace(r.fecha) }}</small></span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Llamado simple -->
    <section class="seccion" style="padding-top:0">
      <div class="contenedor cta">
        <div>
          <h2>¿Fuiste a algún lugar hace poco?</h2>
          <p>Califícalo en 30 segundos y ayuda a otros a decidir.</p>
        </div>
        <RouterLink to="/calificar" class="btn btn-primario"><Icono nombre="estrella" :tam="18" /> Calificar ahora</RouterLink>
      </div>
    </section>

    <section class="seccion" style="padding-top:0">
      <div class="contenedor"><InstalarApp variante="tarjeta" /></div>
    </section>
  </div>
</template>

<style scoped>
.hero { padding: 64px 0 34px; text-align: center; background: radial-gradient(80% 90% at 50% 0%, var(--primario-50) 0%, rgba(244,239,254,0) 70%); }
.hero__in { display: grid; justify-items: center; }
.hero__pill { display: inline-flex; align-items: center; gap: 7px; padding: 6px 13px; border-radius: 99px; background: #fff; border: 1px solid var(--linea); font-size: 13.5px; font-weight: 700; color: var(--tinta); margin-bottom: 18px; }
.hero__pill svg { color: var(--estrella); }
.hero h1 { font-size: clamp(36px, 6vw, 64px); font-weight: 800; letter-spacing: -.035em; max-width: 14ch; }
.hero h1 span { color: var(--primario); }
.hero__sub { font-size: 18px; color: var(--suave); margin: 14px 0 26px; max-width: 44ch; }
.hero__buscar { width: 100%; max-width: 680px; text-align: left; }
.hero__rapidas { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 16px; }

.rubros { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 10px; }
.rubro { display: grid; justify-items: center; gap: 8px; padding: 16px 6px; border-radius: 12px; background: #fff; border: 1px solid var(--linea); text-align: center; transition: all .2s ease; }
.rubro:hover { border-color: var(--c); transform: translateY(-2px); }
.rubro__ic { width: 48px; height: 48px; border-radius: 12px; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 11%, white); }
.rubro__n { font-weight: 700; font-size: 13.5px; color: var(--tinta); }
.seccion-titulo p { display: flex; align-items: center; gap: 5px; }

.op { display: grid; gap: 12px; padding: 18px; align-content: start; }
.op__txt { font-size: 15.5px; color: var(--tinta); display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.op__pie { display: flex; align-items: center; gap: 10px; }
.op__pie span:last-child { display: grid; font-size: 13.5px; }
.op__pie strong { color: var(--tinta); }
.op__pie small { color: var(--suave); }
.op__av { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 800; flex: none; }

.cta { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 28px 30px; border-radius: 12px; background: #fff; border: 1px solid var(--linea); }
.cta h2 { font-size: clamp(20px, 2.6vw, 26px); font-weight: 800; }
.cta p { color: var(--suave); margin-top: 4px; }

@media (max-width: 640px) {
  .hero { padding: 34px 0 22px; }
  .hero__sub { font-size: 16px; margin: 10px 0 20px; }
  .rubros { grid-auto-flow: column; grid-auto-columns: 92px; grid-template-columns: none; overflow-x: auto; scrollbar-width: none; margin: 0 -20px; padding: 2px 20px 6px; }
  .rubro { padding: 12px 4px; }
  .rubro__ic { width: 44px; height: 44px; }
  .rubro__n { font-size: 12.5px; }
  .cta { flex-direction: column; align-items: stretch; text-align: center; padding: 22px; }
}
</style>
