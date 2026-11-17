<script setup>
import Icono from '../components/Icono.vue'
import { CATEGORIAS } from '../data/categorias.js'
import { estado } from '../store.js'
const cuenta = id => estado.negocios.filter(n => n.categoria === id).length
</script>

<template>
  <div class="contenedor cats">
    <h1>Todos los rubros</h1>
    <p class="sub">Elige un rubro para ver todo lo que incluye.</p>
    <div class="grid">
      <div v-for="c in CATEGORIAS" :key="c.id" class="cat" :style="{ '--c': c.color }">
        <RouterLink :to="{ path: '/buscar', query: { cat: c.id } }" class="cat__cab">
          <span class="cat__ic"><Icono :nombre="c.icono" :tam="24" /></span>
          <span><strong>{{ c.nombre }}</strong><small>{{ cuenta(c.id) }} lugares</small></span>
          <Icono nombre="der" class="cat__fl" />
        </RouterLink>
        <div class="cat__subs">
          <RouterLink v-for="s in c.subcategorias" :key="s.id" :to="{ path: '/buscar', query: { cat: c.id, sub: s.id } }">{{ s.nombre }}</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cats { padding-top: 28px; padding-bottom: 40px; }
h1 { font-size: clamp(26px, 4vw, 34px); font-weight: 800; }
.sub { color: var(--suave); margin: 6px 0 22px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
.cat { background: #fff; border: 1px solid var(--linea); border-radius: 12px; padding: 16px; }
.cat__cab { display: flex; align-items: center; gap: 12px; }
.cat__cab span:nth-child(2) { flex: 1; display: grid; }
.cat__cab strong { font-size: 17px; color: var(--tinta); }
.cat__cab small { color: var(--suave); }
.cat__ic { width: 48px; height: 48px; border-radius: 12px; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 12%, white); }
.cat__fl { color: var(--suave); }
.cat__subs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.cat__subs a { font-size: 13.5px; padding: 6px 10px; border-radius: 99px; background: var(--fondo); font-weight: 600; }
.cat__subs a:hover { background: var(--primario-50); color: var(--primario-700); }
</style>
