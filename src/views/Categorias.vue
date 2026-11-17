<script setup>
import { onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import Icono from '../components/Icono.vue'
import { TEMAS, LUGARES } from '../data/categorias.js'
import { estado } from '../store.js'
const cuenta = id => estado.negocios.filter(n => n.categoria === id).length
const grupos = [
  { id: 'temas', titulo: 'Temas', texto: 'Opina de lo que vives todos los días.', lista: TEMAS },
  { id: 'lugares', titulo: 'Lugares y negocios', texto: 'Restaurantes, hoteles, servicios y más.', lista: LUGARES }
]
const route = useRoute()
onMounted(async () => { if (route.hash) { await nextTick(); document.querySelector(route.hash)?.scrollIntoView({ behavior: 'smooth' }) } })
</script>

<template>
  <div class="contenedor cats">
    <h1>Explora</h1>
    <p class="sub">Aquí se opina de todo.</p>
    <section v-for="g in grupos" :id="g.id" :key="g.id" class="grupo">
      <h2>{{ g.titulo }}</h2>
      <p class="sub">{{ g.texto }}</p>
      <div class="grid">
        <RouterLink v-for="c in g.lista" :key="c.id" :to="{ path: '/buscar', query: { cat: c.id } }" class="cat">
          <Icono :nombre="c.icono" :tam="24" class="cat__ic" />
          <span><strong>{{ c.nombre }}</strong><small>{{ cuenta(c.id) }} {{ cuenta(c.id) === 1 ? 'elemento' : 'elementos' }}</small></span>
          <Icono nombre="der" :tam="18" class="cat__fl" />
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cats { padding-top: 28px; padding-bottom: 40px; max-width: 900px; }
h1 { font-size: clamp(28px, 4vw, 36px); font-weight: 800; }
h2 { font-size: 20px; font-weight: 800; }
.sub { color: var(--suave); margin: 4px 0 16px; }
.grupo { margin-top: 18px; scroll-margin-top: 90px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
.cat { display: flex; align-items: center; gap: 14px; padding: 16px; border-radius: 14px; background: #fff; transition: box-shadow .2s ease; }
.cat:hover { box-shadow: var(--sombra-md); }
.cat__ic { color: var(--primario); flex: none; }
.cat span { flex: 1; display: grid; }
.cat strong { color: var(--tinta); font-size: 16px; }
.cat small { color: var(--suave); font-size: 13px; }
.cat__fl { color: var(--tenue); }
</style>
