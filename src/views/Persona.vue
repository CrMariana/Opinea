<script setup>
// Perfil público de una persona, por su @usuario: nombre, @usuario, cifras, sus opiniones visibles y lo que compartió
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Icono from '../components/Icono.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import { estado, compartidosDe, buscarOpinion, usuarioDe, personaPorUsuario, avisar } from '../store.js'
import { notisPersonaActivas, alternarNotisPersona } from '../lib/notificaciones.js'

const props = defineProps({ usuario: String })
const router = useRouter()
const u = computed(() => (props.usuario || '').toLowerCase())
const persona = computed(() => personaPorUsuario(u.value))
// Mi propio enlace (el que comparto): se ve como me ven los demás
const soyYo = computed(() => !!estado.usuario?.usuario && u.value === estado.usuario.usuario)
const nombre = computed(() => soyYo.value ? [estado.usuario.nombre, estado.usuario.apellido].filter(Boolean).join(' ') : persona.value?.nombre || '')
// Las respuestas a consultas no se muestran en el perfil
const opiniones = computed(() => estado.negocios.filter(n => !n.comunidad)
  .flatMap(n => n.resenas.filter(r => (soyYo.value ? r.propia : !r.propia && usuarioDe(r) === u.value) && r.enPerfil !== false).map(r => ({ r, n })))
  .sort((a, b) => b.r.fecha.localeCompare(a.r.fecha)))
// Promedio solo de las opiniones con estrellas (las de debates VS eligen una opción)
const conNota = computed(() => opiniones.value.filter(x => typeof x.r.estrellas === 'number' && x.r.estrellas > 0))
const promedio = computed(() => conNota.value.length ? (conNota.value.reduce((s, x) => s + x.r.estrellas, 0) / conNota.value.length).toFixed(1) : '–')
const iniciales = computed(() => (nombre.value || '?').split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase())
const tab = ref('opiniones')
// Avales recibidos (como los «me gusta») en sus opiniones
const avales = computed(() => opiniones.value.reduce((s, x) => s + (x.r.likes || 0), 0))
// Menú ⋯: activar notificaciones de esta persona y copiar el enlace de su perfil
const verMenu = ref(false)
async function copiarPerfil() { verMenu.value = false; try { await navigator.clipboard.writeText(`${location.origin}/@${u.value}`); avisar('Enlace del perfil copiado') } catch { avisar('No se pudo copiar el enlace') } }
const compartidos = computed(() => soyYo.value ? [...estado.compartidos].reverse().map(buscarOpinion).filter(Boolean) : compartidosDe(nombre.value))
function volver() { window.history.length > 1 ? router.back() : router.push('/') }
</script>

<template>
  <div class="persona contenedor">
    <button class="volver" @click="volver"><Icono nombre="izq" :tam="22" /> Volver</button>
    <!-- @usuario que no existe -->
    <div v-if="!persona && !soyYo" class="no-existe">
      <Icono nombre="usuario" :tam="34" />
      <h1>Este perfil no existe</h1>
      <p>No encontramos a <b>@{{ u }}</b>. Revisa que el @usuario esté bien escrito.</p>
      <RouterLink to="/" class="btn btn-primario">Ir al inicio</RouterLink>
    </div>
    <template v-else>
    <section class="cab">
      <div v-if="!soyYo" class="cab__menu" @focusout="e => !e.currentTarget.contains(e.relatedTarget) && (verMenu = false)">
        <button class="cab__puntos" aria-label="Más opciones" :aria-expanded="verMenu" @click="verMenu = !verMenu"><Icono nombre="puntos" :tam="20" /></button>
        <div v-if="verMenu" class="cab__lista" role="menu">
          <button role="menuitem" @click="verMenu = false; alternarNotisPersona(u, nombre)"><Icono nombre="campana" :tam="17" /> {{ notisPersonaActivas(u) ? 'Desactivar notificaciones' : 'Activar notificaciones' }}</button>
          <button role="menuitem" @click="copiarPerfil"><Icono nombre="enlace" :tam="17" /> Copiar enlace del perfil</button>
        </div>
      </div>
      <span class="av"><img v-if="soyYo && estado.usuario.foto" :src="estado.usuario.foto" alt="" /><template v-else>{{ iniciales }}</template></span>
      <div class="quien">
        <h1 :title="nombre">{{ nombre }}</h1>
        <p class="arroba">@{{ u }}</p>
        <p v-if="soyYo && estado.usuario.bio" class="bio">{{ estado.usuario.bio }}</p>
        <div class="cifras">
          <div class="cifra"><span class="cifra__v"><Icono nombre="chat" :tam="22" /> {{ opiniones.length }}</span><small>Opiniones</small></div>
          <span class="cifra__sep"></span>
          <div class="cifra"><span class="cifra__v"><Icono nombre="estrella" :tam="22" :relleno="true" /> {{ promedio }}</span><small>Promedio</small></div>
          <span class="cifra__sep"></span>
          <div class="cifra"><span class="cifra__v"><Icono nombre="verificado" :tam="22" /> {{ avales }}</span><small>Avales</small></div>
        </div>
      </div>
    </section>

    <div class="tabs" role="tablist">
      <button type="button" role="tab" class="tab" :class="{ on: tab === 'opiniones' }" :aria-selected="tab === 'opiniones'" @click="tab = 'opiniones'">Opiniones</button>
      <button type="button" role="tab" class="tab" :class="{ on: tab === 'compartidos' }" :aria-selected="tab === 'compartidos'" @click="tab = 'compartidos'">Compartidos<span v-if="compartidos.length" class="tab__n">{{ compartidos.length }}</span></button>
    </div>
    <template v-if="tab === 'opiniones'">
      <div v-if="opiniones.length" class="ops">
        <TarjetaOpinion v-for="x in opiniones" :key="x.r.id" :opinion="x.r" :sobre="x.n" />
      </div>
      <p v-else class="vacio">Esta persona aún no tiene opiniones públicas.</p>
    </template>
    <template v-else>
      <div v-if="compartidos.length" class="ops">
        <TarjetaOpinion v-for="x in compartidos" :key="x.r.id" :opinion="x.r" :sobre="x.n" />
      </div>
      <p v-else class="vacio">Esta persona aún no ha compartido opiniones.</p>
    </template>
    </template>
  </div>
</template>

<style scoped>
.persona { max-width: 720px; padding-top: 12px; padding-bottom: 40px; }
.volver { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; font-size: 17px; font-weight: 600; color: var(--tinta); cursor: pointer; padding: 6px 4px 6px 0; margin-bottom: 14px; }
.cab { position: relative; display: flex; align-items: center; gap: 20px; margin-bottom: 22px; }
.cab__menu { position: absolute; top: 0; right: 0; z-index: 15; }
.cab__puntos { width: 40px; height: 40px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.cab__lista { position: absolute; right: 0; top: calc(100% + 6px); min-width: 240px; display: grid; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.cab__lista button { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 0; border-radius: 8px; background: none; font: inherit; font-size: 14.5px; color: var(--tinta); text-align: left; cursor: pointer; }
.cab__lista button:hover { background: var(--primario-50); }
.cab__lista svg { color: var(--suave); }
.av { width: 96px; height: 96px; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 30px; font-weight: 800; color: #fff; background: var(--degradado); }
.quien { flex: 1; min-width: 0; }
.av { overflow: hidden; }
.av img { width: 100%; height: 100%; object-fit: cover; }
.arroba { color: var(--suave); font-size: 14.5px; margin-top: 2px; overflow-wrap: anywhere; }
.no-existe { display: grid; justify-items: center; gap: 10px; text-align: center; padding: 50px 16px; color: var(--suave); }
.no-existe h1 { font-size: 21px; font-weight: 800; color: var(--tinta); }
.no-existe .btn { margin-top: 6px; }
.bio { color: var(--suave); margin-top: 4px; overflow-wrap: anywhere; }
.quien h1 { font-size: 22px; font-weight: 800; line-height: 1.2; overflow-wrap: break-word; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cifras { display: flex; align-items: center; gap: 22px; margin-top: 12px; }
.cifra { display: grid; justify-items: center; gap: 2px; }
.cifra__v { display: inline-flex; align-items: center; gap: 8px; font-size: 24px; font-weight: 800; color: var(--tinta); line-height: 1; }
.cifra__v svg { color: var(--primario); }
.cifra small { font-size: 13.5px; color: var(--suave); }
.cifra__sep { width: 1px; align-self: stretch; background: var(--linea); }
/* Celular: tres cifras (opiniones, promedio y avales) sin salirse de la pantalla */
@media (max-width: 480px) { .cifras { gap: 12px; } .cifra__v { font-size: 19px; gap: 5px; } .cifra__v svg { width: 19px; height: 19px; } .cifra small { font-size: 12px; } }
.tabs { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--linea); margin-bottom: 16px; }
.tab { position: relative; height: 46px; border: 0; background: none; font: inherit; font-size: 15.5px; font-weight: 600; color: var(--suave); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.tab.on { color: var(--primario-700); }
.tab.on::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 3px; border-radius: 3px; background: var(--primario); }
.tab__n { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-size: 12px; display: inline-grid; place-items: center; }
.ops { display: grid; gap: 12px; }
.vacio { color: var(--suave); text-align: center; padding: 30px 0; }
@media (max-width: 420px) { .cab { gap: 16px; } .av { width: 84px; height: 84px; } }
</style>
