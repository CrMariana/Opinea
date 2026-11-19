<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import Icono from './components/Icono.vue'
import Buscador from './components/Buscador.vue'
import PopupUbicacion from './components/PopupUbicacion.vue'
import InstalarApp from './components/InstalarApp.vue'
import ModalCalificar from './components/ModalCalificar.vue'
import { estado, aviso, ciudadActual, modalCalificar } from './store.js'

const route = useRoute()
const verUbicacion = ref(false)
const enInicio = computed(() => route.name === 'inicio' || route.name === 'propuesta')

// Barra inferior tipo Facebook: se oculta al bajar y reaparece al subir
const barraOculta = ref(false)
let ultimoY = 0
function alDesplazar() {
  const y = window.scrollY
  const dif = y - ultimoY
  if (Math.abs(dif) < 6) return
  barraOculta.value = dif > 0 && y > 80
  ultimoY = y
}

onMounted(() => {
  // Primera visita: invitamos a activar la ubicación a los 1,2 s
  if (estado.permisoUbicacion === 'pendiente') setTimeout(() => (verUbicacion.value = true), 1200)
  window.addEventListener('scroll', alDesplazar, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', alDesplazar))

const nav = [
  { to: '/', nombre: 'Inicio', icono: 'inicio' },
  { to: '/buscar', nombre: 'Explorar', icono: 'brujula' },
  { to: '/calificar', nombre: 'Calificar', icono: 'mas', destacado: true },
  { to: '/categorias', nombre: 'Temas', icono: 'cuadricula' },
  { to: '/perfil', nombre: 'Perfil', icono: 'usuario' }
]
</script>

<template>
  <header class="cab" :class="{ 'cab--inicio': enInicio }">
    <div class="contenedor cab__fila">
      <RouterLink to="/" class="logo" aria-label="Opinea, inicio">
        <img src="/logo.svg" alt="Opinea" class="logo__img" width="124" height="28" />
      </RouterLink>

      <div v-if="!enInicio" class="cab__buscar solo-escritorio"><Buscador :inicial="(route.query.q || '')" /></div>

      <nav class="cab__nav solo-escritorio" aria-label="Principal">
        <RouterLink to="/buscar" class="cab__link">Explorar</RouterLink>
        <RouterLink to="/categorias" class="cab__link">Temas</RouterLink>
      </nav>

      <div class="cab__acciones">
        <button class="ubic" :title="ciudadActual ? 'Cambiar ubicación' : 'Activar ubicación'" @click="verUbicacion = true">
          <Icono nombre="ubicacion" :tam="17" />
          <span>{{ ciudadActual || 'Ubicación' }}</span>
        </button>
        <RouterLink to="/calificar" class="btn btn-primario btn-sm solo-escritorio"><Icono nombre="estrella" :tam="16" /> Calificar</RouterLink>
        <RouterLink to="/perfil" class="icono-btn solo-escritorio" aria-label="Mi perfil"><Icono nombre="usuario" /></RouterLink>
      </div>
    </div>
  </header>

  <main class="principal">
    <RouterView v-slot="{ Component }">
      <Transition name="pagina" mode="out-in"><component :is="Component" :key="route.path" /></Transition>
    </RouterView>
  </main>

  <footer class="pie solo-escritorio">
    <div class="contenedor pie__fila">
      <div class="logo"><img src="/logo.svg" alt="Opinea" class="logo__img" width="106" height="24" /></div>
      <p>Opina de todo. Tu opinión es importante.</p>
      <nav><RouterLink to="/buscar">Explorar</RouterLink><RouterLink to="/categorias">Temas</RouterLink><RouterLink to="/calificar">Opinar</RouterLink></nav>
    </div>
  </footer>

  <!-- Barra inferior tipo app (celular) -->
  <nav class="barra solo-movil" :class="{ 'barra--oculta': barraOculta || enInicio }" aria-label="Navegación">
    <RouterLink v-for="n in nav" :key="n.to" :to="n.to" class="barra__item" :class="{ 'barra__item--fab': n.destacado }" exact-active-class="activo">
      <span class="barra__ic"><Icono :nombre="n.icono" :tam="n.destacado ? 24 : 22" /></span>
      <span class="barra__txt">{{ n.nombre }}</span>
    </RouterLink>
  </nav>

  <InstalarApp />

  <Transition name="velo"><ModalCalificar v-if="modalCalificar.abierto" /></Transition>

  <Transition name="velo"><PopupUbicacion v-if="verUbicacion" @cerrar="verUbicacion = false" /></Transition>

  <Transition name="pagina"><div v-if="aviso.visible" class="toast" role="status">{{ aviso.texto }}</div></Transition>
</template>

<style scoped>
.cab { position: sticky; top: 0; z-index: 50; background: rgba(246, 249, 247, .86); backdrop-filter: saturate(160%) blur(14px); border-bottom: 1px solid var(--linea); padding-top: env(safe-area-inset-top); }
.cab--inicio { background: rgba(255, 255, 255, .9); }
.cab__fila { height: 68px; display: flex; align-items: center; gap: 20px; }
.logo { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; font-size: 21px; color: var(--tinta); letter-spacing: -.02em; flex: none; }
.logo__img { height: 28px; width: auto; }
.cab__buscar { flex: 1; max-width: 460px; }
.cab__nav { display: flex; gap: 6px; }
.cab__link { padding: 8px 12px; border-radius: 10px; font-weight: 600; color: var(--texto); }
.cab__link:hover, .cab__link.router-link-active { background: var(--primario-50); color: var(--primario-700); }
.cab__acciones { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.ubic { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; font-weight: 700; font-size: 14px; color: var(--tinta); cursor: pointer; max-width: 170px; }
.ubic svg { color: var(--primario); flex: none; }
.ubic span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ubic:hover { border-color: var(--primario); }
/* Entre 860 y 1100 px la cabecera aprieta: la ciudad queda solo como ícono */
@media (max-width: 1100px) and (min-width: 861px) { .ubic span { display: none; } .ubic { padding: 0 10px; } }
.cab__buscar { min-width: 0; }

.principal { min-height: calc(100dvh - 68px); }
@media (max-width: 860px) { .barra { display: grid !important; } .principal { padding-bottom: calc(var(--barra-inferior) + env(safe-area-inset-bottom)); } .cab__fila { height: 60px; } }

.pie { border-top: 1px solid var(--linea); background: #fff; margin-top: 30px; }
.pie__fila { display: flex; align-items: center; gap: 24px; padding-top: 26px; padding-bottom: 26px; color: var(--suave); font-size: 14px; }
.pie__fila .logo__img { height: 24px; }
.pie__fila nav { margin-left: auto; display: flex; gap: 18px; font-weight: 600; color: var(--texto); }

.barra { position: fixed; z-index: 60; left: 0; right: 0; bottom: 0; height: calc(var(--barra-inferior) + env(safe-area-inset-bottom)); padding-bottom: env(safe-area-inset-bottom); grid-template-columns: repeat(5, 1fr); background: rgba(255,255,255,.96); backdrop-filter: blur(14px); border-top: 1px solid var(--linea); transition: transform .25s ease; }
/* Se oculta del todo (incluido el botón central, que sobresale 26 px) */
.barra--oculta { transform: translateY(calc(100% + 40px)); }
.barra__item { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--suave); font-size: 11px; font-weight: 700; }
.barra__item.activo { color: var(--primario); }
.barra__item--fab .barra__ic { width: 52px; height: 52px; margin-top: -26px; border-radius: 12px; display: grid; place-items: center; background: var(--degradado); color: #fff; box-shadow: 0 12px 24px -10px rgba(97,20,240,.5); border: 4px solid #fff; }
.barra__item--fab { color: var(--primario-700); }

.toast { position: fixed; z-index: 120; left: 50%; top: calc(80px + env(safe-area-inset-top)); transform: translateX(-50%); background: var(--tinta); color: #fff; padding: 12px 18px; border-radius: 12px; font-weight: 600; font-size: 14px; box-shadow: var(--sombra-lg); max-width: calc(100% - 32px); text-align: center; }
</style>
