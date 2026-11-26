<script setup>
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icono from './components/Icono.vue'
import Buscador from './components/Buscador.vue'
import PopupUbicacion from './components/PopupUbicacion.vue'
import SelectorUbicacion from './components/SelectorUbicacion.vue'
import Politicas from './components/Politicas.vue'
import InstalarApp from './components/InstalarApp.vue'
import ModalCalificar from './components/ModalCalificar.vue'
import InfoOpinea from './components/InfoOpinea.vue'
import { estado, pedirUbicacion, aviso, ciudadActual, etiquetaUbicacion, modalCalificar, politicasAceptadas, avisar } from './store.js'

const route = useRoute()
const router = useRouter()
// Botón de perfil: tarjeta con mis datos y acceso a la configuración
const verPerfil = ref(false)
// Políticas: el ícono tintinea si ya tienes perfil y aún no las aceptas
const verPoliticas = ref(false)
const tintinea = computed(() => !!estado.usuario && !politicasAceptadas.value)
const inicialPerfil = computed(() => (estado.usuario?.nombre || '?')[0].toUpperCase())
function irConfig() {
  verPerfil.value = false
  router.push({ path: '/perfil', query: { config: '1' } })
}
// Pie de página: misión, cómo funciona y términos se abren en un popup
const verInfo = ref('')
// «Verificar mi perfil»: abre Configurar perfil con el flyer desplegado (sin perfil, primero hay que crearlo)
function irVerificar() {
  if (!estado.usuario) { avisar('Primero crea tu perfil para poder verificarlo'); router.push('/perfil'); return }
  router.push({ path: '/perfil', query: { verificar: '1' } })
}
const verUbicacion = ref(false)
const enInicio = computed(() => route.name === 'inicio')

// Barra inferior tipo Facebook: se oculta al bajar y reaparece al subir
const barraOculta = ref(false)
let ultimoY = 0
// Inicio: el logo pequeño de la cabecera aparece solo cuando el logo grande ya quedó debajo de la cabecera
const logoGrandeOculto = ref(false)
function revisarLogo() {
  const el = document.querySelector('.hero__logo'), cab = document.querySelector('header.cab')
  logoGrandeOculto.value = !!el && !!cab && el.getBoundingClientRect().bottom < cab.getBoundingClientRect().bottom
}
watch(() => route.path, () => nextTick(() => setTimeout(revisarLogo, 350)))
// En el inicio, tocar el logo de la cabecera sube al principio
function alTocarLogo() { if (enInicio.value) window.scrollTo({ top: 0, behavior: 'smooth' }) }
function alDesplazar() {
  revisarLogo()
  const y = window.scrollY
  const dif = y - ultimoY
  if (Math.abs(dif) < 6) return
  barraOculta.value = dif > 0 && y > 80
  ultimoY = y
}

// Otras pantallas (p. ej. Tendencias) piden abrir el selector de ubicación
const verSelector = ref(false)
const alAbrirUbicacion = () => (verSelector.value = true)

onMounted(() => {
  // Primera visita: invitamos a activar la ubicación a los 1,2 s
  if (estado.permisoUbicacion === 'pendiente') setTimeout(() => (verUbicacion.value = true), 1200)
  // Permiso ya dado y ubicación por GPS (no elegida a mano): al abrir se actualiza el distrito por si te moviste
  else if (estado.permisoUbicacion === 'concedido' && estado.ubicacion?.precisa) pedirUbicacion({ silencioso: true })
  window.addEventListener('scroll', alDesplazar, { passive: true })
  window.addEventListener('abrir-ubicacion', alAbrirUbicacion)
})
onUnmounted(() => {
  window.removeEventListener('scroll', alDesplazar)
  window.removeEventListener('abrir-ubicacion', alAbrirUbicacion)
})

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
      <!-- Celular, dentro de las páginas: logo completo pequeño (en el inicio no aparece) -->
      <Transition name="logo-cab">
        <RouterLink v-if="!enInicio || logoGrandeOculto" to="/" class="logo logo--movil" aria-label="Opinea, inicio" @click="alTocarLogo">
          <img src="/logo.svg" alt="Opinea" class="logo__img logo__icono" width="124" height="28" />
        </RouterLink>
      </Transition>

      <div v-if="!enInicio" class="cab__buscar solo-escritorio"><Buscador :inicial="(route.query.q || '')" /></div>

      <nav class="cab__nav solo-escritorio" aria-label="Principal">
        <RouterLink to="/buscar" class="cab__link">Explorar</RouterLink>
        <RouterLink to="/categorias" class="cab__link">Temas</RouterLink>
      </nav>

      <div class="cab__acciones">
        <button class="ubic" :title="etiquetaUbicacion ? 'Cambiar ubicación' : 'Elegir ubicación'" @click="verSelector = true">
          <Icono nombre="ubicacion" :tam="17" />
          <span>{{ etiquetaUbicacion || 'Ubicación' }}</span>
        </button>
        <button class="icono-btn politicas-btn" aria-label="Políticas y acuerdos" title="Políticas y acuerdos" @click="verPoliticas = true"><Icono nombre="escudo" /></button>
        <RouterLink to="/perfil" class="icono-btn perfil-btn" aria-label="Mi perfil" title="Mi perfil"><Icono nombre="usuario" /></RouterLink>
      </div>
    </div>
  </header>

  <main class="principal">
    <RouterView v-slot="{ Component }">
      <Transition name="pagina" mode="out-in"><component :is="Component" :key="route.path" /></Transition>
    </RouterView>
  </main>

  <footer class="pie">
    <div class="contenedor pie__col">
      <nav class="pie__links" aria-label="Información">
        <button type="button" @click="verInfo = 'mision'">Nuestra misión</button>
        <button type="button" @click="verInfo = 'como'">Cómo funciona</button>
        <button type="button" @click="verInfo = 'terminos'">Términos y condiciones</button>
        <button type="button" @click="irVerificar">Verificar mi perfil</button>
        <a href="mailto:contacto@opinea.app">contacto@opinea.app</a>
      </nav>
      <p class="pie__firma"><img src="/logo.svg" alt="Opinea" width="80" height="18" /></p>
    </div>
  </footer>



  <Transition name="velo"><ModalCalificar v-if="modalCalificar.abierto" /></Transition>

  <Transition name="velo"><PopupUbicacion v-if="verUbicacion" @cerrar="verUbicacion = false" /></Transition>

  <Transition name="velo"><SelectorUbicacion v-if="verSelector" @cerrar="verSelector = false" /></Transition>

  <Transition name="velo"><InfoOpinea v-if="verInfo" :tema="verInfo" @cerrar="verInfo = ''" /></Transition>

  <Transition name="velo"><Politicas v-if="verPoliticas" @cerrar="verPoliticas = false" /></Transition>

  <Transition name="pagina"><div v-if="aviso.visible" class="toast" role="status">{{ aviso.texto }}</div></Transition>
</template>

<style scoped>
.cab { position: sticky; top: 0; z-index: 50; background: rgba(246, 249, 247, .86); backdrop-filter: saturate(160%) blur(14px); border-bottom: 1px solid var(--linea); padding-top: env(safe-area-inset-top); }
.cab--inicio { background: rgba(255, 255, 255, .9); }
.cab__fila { height: 68px; display: flex; align-items: center; gap: 20px; }
.logo { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; font-size: 21px; color: var(--tinta); letter-spacing: -.02em; flex: none; }
.logo__img { height: 28px; width: auto; }
.logo__icono { height: 22px; width: auto; }
/* Inicio: el logo de la cabecera entra con un fundido suave al bajar */
.logo-cab-enter-active, .logo-cab-leave-active { transition: opacity .2s ease, transform .2s ease; }
.logo-cab-enter-from, .logo-cab-leave-to { opacity: 0; transform: translateY(-4px); }
/* Cabecera: sin bordes y todos los íconos y textos en un mismo gris */
.ubic, .politicas-btn, .perfil-btn { border: 0 !important; background: none !important; box-shadow: none !important; color: var(--suave) !important; }
.ubic svg, .politicas-btn svg, .perfil-btn svg { color: var(--suave) !important; }
/* Sin animaciones ni transiciones en los botones de la cabecera (web y celular) */
.politicas-btn, .perfil-btn, .ubic, .politicas-btn *, .perfil-btn *, .ubic * { animation: none !important; transition: none !important; }
/* Logo pequeño dentro de las páginas (no aparece en el inicio) */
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
/* Celulares muy angostos: la ubicación queda solo con su ícono para que la cabecera quepa */
@media (max-width: 380px) { .ubic span { display: none; } .ubic { padding: 0 8px; } .cab__fila { gap: 10px; } }
.cab__buscar { min-width: 0; }

.principal { min-height: calc(100dvh - 68px); }
@media (max-width: 860px) { .barra { display: grid !important; } .principal { padding-bottom: calc(var(--barra-inferior) + env(safe-area-inset-bottom)); } .cab__fila { height: 60px; } }

.pie { border-top: 1px solid var(--linea); background: #fff; margin-top: 30px; }
.pie__col { display: grid; justify-items: center; gap: 14px; padding-top: 24px; padding-bottom: calc(24px + env(safe-area-inset-bottom)); text-align: center; }
.pie__links { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; }
.pie__links > * { font-size: 13.5px; font-weight: 500; color: var(--texto); background: none; border: 0; padding: 4px 0; cursor: pointer; }
.pie__links > * + *::before { content: '|'; color: var(--linea); margin: 0 10px; font-weight: 400; }
.pie__links > *:hover { color: var(--primario); }
/* Celular: los enlaces bajan de línea, así que van sin «|» y con espacio entre ellos */
@media (max-width: 760px) { .pie__links { gap: 4px 18px; } .pie__links > * + *::before { content: none; } }
.pie__firma { display: inline-flex; align-items: center; gap: 8px; color: var(--suave); font-size: 13px; }
.pie__firma img { height: 18px; width: auto; }

.barra { position: fixed; z-index: 60; left: 0; right: 0; bottom: 0; height: calc(var(--barra-inferior) + env(safe-area-inset-bottom)); padding-bottom: env(safe-area-inset-bottom); grid-template-columns: repeat(5, 1fr); background: rgba(255,255,255,.96); backdrop-filter: blur(14px); border-top: 1px solid var(--linea); transition: transform .25s ease; }
/* Se oculta del todo (incluido el botón central, que sobresale 26 px) */
.barra--oculta { transform: translateY(calc(100% + 40px)); }
.barra__item { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--suave); font-size: 11px; font-weight: 700; }
.barra__item.activo { color: var(--primario); }
.barra__item--fab .barra__ic { width: 52px; height: 52px; margin-top: -26px; border-radius: 12px; display: grid; place-items: center; background: var(--degradado); color: #fff; box-shadow: 0 12px 24px -10px rgba(97,20,240,.5); border: 4px solid #fff; }
.barra__item--fab { color: var(--primario-700); }

.perfil-wrap { position: relative; }
.perfil-fondo { position: fixed; inset: 0; z-index: 70; }
.perfil-card { position: absolute; top: calc(100% + 10px); right: 0; z-index: 80; width: min(300px, 86vw); background: #fff; border-radius: 16px; box-shadow: var(--sombra-lg); padding: 16px; display: grid; gap: 12px; }
.pc__cab { display: flex; align-items: center; gap: 12px; }
.pc__av { width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--degradado); color: #fff; font-weight: 800; font-size: 18px; overflow: hidden; }
.pc__av img { width: 100%; height: 100%; object-fit: cover; }
.pc__datos { flex: 1; min-width: 0; display: grid; }
.pc__datos strong { color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc__datos small { color: var(--suave); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc__cfg { flex: none; width: 36px; height: 36px; border: 0; border-radius: 10px; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.pc__cfg:hover { background: var(--linea); }
.pc__ver { text-align: center; padding: 10px; border-radius: 10px; background: var(--primario-50); color: var(--primario-700); font-weight: 600; }

.toast { position: fixed; z-index: 120; left: 50%; top: calc(80px + env(safe-area-inset-top)); transform: translateX(-50%); background: var(--tinta); color: #fff; padding: 12px 18px; border-radius: 12px; font-weight: 600; font-size: 14px; box-shadow: var(--sombra-lg); max-width: calc(100% - 32px); text-align: center; }
</style>
