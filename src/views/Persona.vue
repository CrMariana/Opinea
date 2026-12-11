<script setup>
// Perfil público de una persona, por su @usuario: nombre, @usuario, cifras, sus opiniones visibles y lo que compartió
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Icono from '../components/Icono.vue'
import Carrusel from '../components/Carrusel.vue'
import TarjetaPerfil from '../components/TarjetaPerfil.vue'
import TextoMenciones from '../components/TextoMenciones.vue'
import { tipoDe, iconoDe, categoriaPorId } from '../data/categorias.js'
import { conPunto, textoReal } from '../lib/texto.js'
import { estado, compartidosDe, buscarOpinion, usuarioDe, personaPorUsuario, avisar, sinRepetir, alternarCompartido, alternarGuardado, esVS } from '../store.js'
import { notisPersonaActivas, alternarNotisPersona } from '../lib/notificaciones.js'

const props = defineProps({ usuario: String })
const router = useRouter()
const u = computed(() => (props.usuario || '').toLowerCase())
const persona = computed(() => personaPorUsuario(u.value))
// Mi propio enlace (el que comparto): se ve como me ven los demás
const soyYo = computed(() => !!estado.usuario?.usuario && u.value === estado.usuario.usuario)
const nombre = computed(() => soyYo.value ? [estado.usuario.nombre, estado.usuario.apellido].filter(Boolean).join(' ') : persona.value?.nombre || '')
// Pestaña Opiniones: solo calificaciones (sin respuestas a consultas ni votos de debates VS)
const opiniones = computed(() => estado.negocios.filter(n => !n.comunidad && !esVS(n))
  .flatMap(n => n.resenas.filter(r => (soyYo.value ? r.propia : !r.propia && usuarioDe(r) === u.value) && r.enPerfil !== false).map(r => ({ r, n })))
  .sort((a, b) => b.r.fecha.localeCompare(a.r.fecha)))
// Promedio solo de las opiniones con estrellas (las de debates VS eligen una opción)
const conNota = computed(() => opiniones.value.filter(x => typeof x.r.estrellas === 'number' && x.r.estrellas > 0))
const promedio = computed(() => conNota.value.length ? (conNota.value.reduce((s, x) => s + x.r.estrellas, 0) / conNota.value.length).toFixed(1) : '–')
// Una sola letra, como en «Mi perfil» y en la maqueta
const iniciales = computed(() => (nombre.value || '?').trim()[0].toUpperCase())
const tab = ref('opiniones')
// Avales recibidos (como los «me gusta») en sus opiniones
const avales = computed(() => opiniones.value.reduce((s, x) => s + (x.r.likes || 0), 0))
// Menú ⋯: activar notificaciones de esta persona y copiar el enlace de su perfil
const verMenu = ref(false)
async function copiarPerfil() { verMenu.value = false; try { await navigator.clipboard.writeText(`${location.origin}/@${u.value}`); avisar('Enlace del perfil copiado') } catch { avisar('No se pudo copiar el enlace') } }
const compartidos = computed(() => soyYo.value ? [...estado.compartidos].reverse().map(buscarOpinion).filter(Boolean) : compartidosDe(nombre.value))
// Tarjetas con el mismo formato que «Mi perfil»: foto al costado, título, categoría · ubicación, fecha y texto
// Filtro por categoría (maqueta de David): «Todo» + las categorías principales de sus opiniones
const catActiva = ref(null)
const grupoDe = n => categoriaPorId[n?.categoria]?.nombre || tipoDe(n)
const categorias = computed(() => {
  const m = new Map()
  for (const x of opiniones.value) { const t = grupoDe(x.n); if (t) m.set(t, (m.get(t) || 0) + 1) }
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
})
watch(categorias, c => { if (catActiva.value && !c.some(([t]) => t === catActiva.value)) catActiva.value = null })
watch(() => props.usuario, () => { catActiva.value = null })
const lista = computed(() => tab.value === 'opiniones' ? (catActiva.value ? opiniones.value.filter(x => grupoDe(x.n) === catActiva.value) : opiniones.value) : compartidos.value)
const fotoDe = o => o.fotos?.[0] || o.foto || ''
const dondeDe = (o, n) => (n.online ? 'Online' : [n.distrito, n.ciudad].filter(Boolean).join(', ')) || sinRepetir(o.ubicacion)
const fecha = iso => new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
const expandidos = ref({})
const desborda = ref({})
function medirTextos() {
  const m = {}
  document.querySelectorAll('.pub__texto.corto[data-op]').forEach(el => { m[el.dataset.op] = el.scrollHeight > el.clientHeight + 1 })
  desborda.value = { ...desborda.value, ...m }
}
onMounted(() => { window.addEventListener('resize', medirTextos); nextTick(medirTextos) })
onUnmounted(() => window.removeEventListener('resize', medirTextos))
watch(lista, () => nextTick(medirTextos))
const menuId = ref(null)
function irA(e, n, o) { if (e.target.closest('.pub__menu-wrap, .pub__mas, a, button')) return; router.push(`/negocio/${n.id}#op-${o.id}`) }
function compartir(o) { if (o.propia) return avisar('Es tu opinión'); const ok = alternarCompartido(o); avisar(ok ? 'Compartida en tu perfil' : 'Quitada de tu perfil') }
async function copiar(n, o) { menuId.value = null; try { await navigator.clipboard.writeText(`${location.origin}/negocio/${n.id}#op-${o.id}`); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') } }
function guardar(o) { menuId.value = null; avisar(alternarGuardado(o) ? 'Guardada' : 'Quitada de guardados') }
function volver() { window.history.length > 1 ? router.back() : router.push('/') }
</script>

<template>
  <div class="persona contenedor">
    <button class="volver" aria-label="Volver" @click="volver"><Icono nombre="izq" :tam="22" /></button>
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
      <span class="av" :class="{ 'av--letra': !(soyYo && estado.usuario.foto) }"><img v-if="soyYo && estado.usuario.foto" :src="estado.usuario.foto" alt="" /><template v-else>{{ iniciales }}</template></span>
      <div class="quien">
        <h1 :title="nombre">{{ nombre }}</h1>
        <p class="arroba">@{{ u }}</p>
        <p v-if="soyYo && estado.usuario.bio" class="bio">{{ estado.usuario.bio }}</p>
        <div class="cifras">
          <div class="cifra"><span class="cifra__v"><Icono nombre="chat" :tam="22" /> {{ opiniones.length }}</span><small>Opiniones</small></div>
          <div class="cifra"><span class="cifra__v"><Icono nombre="estrella" :tam="22" :relleno="true" /> {{ promedio }}</span><small>Promedio</small></div>
          <div class="cifra"><span class="cifra__v"><Icono nombre="verificado" :tam="22" /> {{ avales }}</span><small>Avales</small></div>
        </div>
      </div>
    </section>

    <!-- Pestañas solo con íconos, como en mi perfil -->
    <div class="tabs" role="tablist">
      <button type="button" role="tab" class="tab" :class="{ on: tab === 'opiniones' }" :aria-selected="tab === 'opiniones'" aria-label="Opiniones" title="Opiniones" @click="tab = 'opiniones'"><Icono nombre="estrella" :tam="26" :grosor="2" /></button>
      <button type="button" role="tab" class="tab" :class="{ on: tab === 'compartidos' }" :aria-selected="tab === 'compartidos'" aria-label="Compartidos" title="Compartidos" @click="tab = 'compartidos'"><Icono nombre="diagonal" :tam="26" :grosor="2" /></button>
    </div>
    <template v-if="tab === 'opiniones'">
      <div v-if="categorias.length > 1" class="listas" aria-label="Filtrar opiniones">
        <button type="button" class="pill" :class="{ on: !catActiva }" :aria-pressed="!catActiva" @click="catActiva = null">Todo</button>
        <button v-for="[t, c] in categorias" :key="t" type="button" class="pill" :class="{ on: catActiva === t }" :aria-pressed="catActiva === t" @click="catActiva = catActiva === t ? null : t">{{ t }} <span>{{ c }}</span></button>
      </div>
      <TransitionGroup v-if="lista.length" :key="tab + (catActiva || '')" tag="div" name="tarjeta" class="pubs" appear>
        <TarjetaPerfil v-for="({ r: o, n }, i) in lista" :key="o.id" :o="o" :n="n" :i="i" :style="{ '--d': Math.min(i, 6) * 50 + 'ms' }"
          :compartida="estado.compartidos.includes(o.id)" titulo-compartir="Compartir en mi perfil" @compartir="compartir(o)">
          <template #menu>
            <button @click="copiar(n, o)"><Icono nombre="enlace" :tam="16" /> Compartir enlace</button>
            <button @click="guardar(o)"><Icono nombre="marcador" :tam="16" /> {{ estado.guardados.includes(o.id) ? 'Quitar de guardados' : 'Guardar' }}</button>
          </template>
        </TarjetaPerfil>
      </TransitionGroup>
      <p v-else class="vacio">{{ soyYo ? 'Todavía no tienes opiniones públicas.' : 'Esta persona aún no tiene opiniones públicas.' }}</p>
    </template>
    <template v-else>
      <TransitionGroup v-if="lista.length" :key="tab" tag="div" name="tarjeta" class="pubs" appear>
        <TarjetaPerfil v-for="({ r: o, n }, i) in lista" :key="o.id" :o="o" :n="n" :i="i" :style="{ '--d': Math.min(i, 6) * 50 + 'ms' }"
          :compartida="estado.compartidos.includes(o.id)" titulo-compartir="Compartir en mi perfil" @compartir="compartir(o)">
          <template #menu>
            <button @click="copiar(n, o)"><Icono nombre="enlace" :tam="16" /> Compartir enlace</button>
            <button @click="guardar(o)"><Icono nombre="marcador" :tam="16" /> {{ estado.guardados.includes(o.id) ? 'Quitar de guardados' : 'Guardar' }}</button>
          </template>
        </TarjetaPerfil>
      </TransitionGroup>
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
.cab__puntos { width: 40px; height: 40px; border: 0; border-radius: 50%; background: none; color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.cab__lista { position: absolute; right: 0; top: calc(100% + 6px); min-width: 240px; display: grid; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.cab__lista button { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 0; border-radius: 8px; background: none; font: inherit; font-size: 14.5px; color: var(--tinta); text-align: left; cursor: pointer; }
.cab__lista button:hover { background: var(--primario-50); }
.cab__lista svg { color: var(--suave); }
.av { width: 96px; height: 96px; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 30px; font-weight: 800; color: #fff; background: var(--degradado); }
.quien { flex: 1; min-width: 0; }
.av { overflow: hidden; }
.av img { width: 100%; height: 100%; object-fit: cover; }
.arroba { color: var(--suave); font-size: 14.5px; margin-top: -2px; line-height: 1.2; overflow-wrap: anywhere; }
.no-existe { display: grid; justify-items: center; gap: 10px; text-align: center; padding: 50px 16px; color: var(--suave); }
.no-existe h1 { font-size: 21px; font-weight: 800; color: var(--tinta); }
.no-existe .btn { margin-top: 6px; }
.bio { color: var(--suave); margin-top: 10px; overflow-wrap: anywhere; }
.quien h1 { font-size: 22px; font-weight: 800; line-height: 1.2; overflow-wrap: break-word; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cifras { display: flex; align-items: center; gap: 22px; margin-top: 12px; }
.cifra { display: grid; justify-items: center; gap: 2px; }
.cifra__v { display: inline-flex; align-items: center; gap: 8px; font-size: 24px; font-weight: 800; color: var(--tinta); line-height: 1; }
.cifra__v svg { color: var(--primario); }
.cifra small { font-size: 13.5px; color: var(--suave); }
.cifra__sep { width: 1px; align-self: stretch; background: var(--linea); }
/* Celular: tres cifras (opiniones, promedio y avales) sin salirse de la pantalla */
@media (max-width: 480px) { .cifras { gap: 12px; } .cifra__v { font-size: 19px; gap: 5px; } .cifra__v svg { width: 19px; height: 19px; } .cifra small { font-size: 12px; } }
.tabs { display: grid; grid-template-columns: 1fr 1fr; margin-bottom: 18px; }
.tab { position: relative; height: 46px; border: 0; background: none; font: inherit; font-size: 14.5px; font-weight: 500; color: var(--suave); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.tab.on { color: var(--tinta); font-weight: 600; }
.tab.on::after { content: ''; position: absolute; left: 22%; right: 22%; bottom: -1px; height: 2px; border-radius: 2px; background: #c9c3d9; }
.tab__n { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 99px; background: var(--linea-suave); font-size: 12px; display: inline-grid; place-items: center; }
.pubs { display: grid; gap: 12px; }
.pub { display: flex; gap: 14px; padding: 16px; background: #fff; border: 1px solid var(--linea); border-radius: 18px; box-shadow: var(--sombra-sm); cursor: pointer; }
@media (hover: hover) { .pub:hover { border-color: var(--primario-100, #e4dcff); } }
.pub.oculta { opacity: .65; }
.pub__mini { width: 88px; height: 118px; align-self: flex-start; flex: none; border-radius: 14px; overflow: hidden; display: grid; place-items: center; }
.pub__mini img { width: 100%; height: 100%; object-fit: cover; }
.pub__mini > :not(svg) { width: 100%; height: 100%; }
@media (max-width: 420px) { .pub__mini { width: 72px; height: 96px; } .pub { gap: 12px; padding: 14px; } .pub .pub__cuerpo { min-height: 96px; } }
.pub__mini--foto { cursor: zoom-in; }
.pub__mini:not(.pub__mini--foto) { background: #f4f4f7; color: #a5a5b4; }
.pub__donde { display: flex; align-items: center; gap: 4px; margin-top: -2px; color: var(--suave); font-size: 13px; min-width: 0; }
.pub__donde svg { flex: none; }
.pub__donde span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pub__nota { flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 99px; background: var(--primario-50); font-weight: 800; font-size: 14.5px; color: var(--tinta); }
.pub__nota svg { color: var(--primario); }
.pub__voto { max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; font-size: 13px; font-weight: 700; color: var(--primario-700); }
.pub__acc { display: flex; align-items: center; gap: 18px; margin-top: 6px; color: var(--suave); }
.pub__dato { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; }
.pub__btn { border: 0; background: none; color: var(--suave); padding: 4px; border-radius: 8px; display: grid; cursor: pointer; }
.pub__btn:hover { background: var(--linea-suave); color: var(--tinta); }
.pub__cuerpo { flex: 1; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 4px; }
.pub__cuerpo { min-height: 118px; grid-template-rows: auto auto auto auto auto 1fr; }
.pub__acc { align-self: end; }
.pub__cab { display: flex; align-items: flex-start; gap: 8px; }
.pub__nombre { flex: 1; min-width: 0; font-weight: 700; font-size: 16.5px; color: var(--tinta); overflow-wrap: anywhere; line-height: 1.3; } /* el título completo (las preguntas largas no se cortan) */
.pub__meta { color: var(--suave); font-size: 13px; margin-top: -6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pub__lugar { display: inline-flex; align-items: center; gap: 3px; color: var(--texto); }
.pub__lugar svg { color: var(--suave); }
.pub__fecha { color: var(--suave); font-size: 12.5px; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pub__meta b { color: var(--primario-700); font-weight: 700; }
.pub__estrellas { display: flex; gap: 1px; flex: none; font-size: 15px; line-height: 1; color: #d9d9e3; }
.pub__puntaje { flex: none; align-self: flex-start; }
.pub__num { font-size: 18px; font-weight: 800; line-height: 1; color: var(--tinta); }
.pub__estrellas .on { color: var(--estrella); }
.pub__texto { color: var(--texto); font-size: 15px; line-height: 1.45; margin-top: 2px; overflow-wrap: anywhere; }
.pub__texto.corto { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.pub__mas { justify-self: start; display: inline-flex; align-items: center; gap: 3px; border: 0; background: none; padding: 0; color: var(--suave); font-weight: 500; font-size: 13px; cursor: pointer; }
.pub__oculta { color: var(--suave); font-weight: 600; }
.pub__menu-wrap { position: relative; flex: none; margin: 0 -6px 0 auto; }
.pub__puntos { border: 0; background: none; color: var(--tenue); padding: 4px; border-radius: 8px; cursor: pointer; display: grid; }
.pub__puntos:hover { color: var(--tinta); }
.pub__menu { position: absolute; right: 0; bottom: calc(100% + 4px); z-index: 20; min-width: 220px; display: grid; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.pub__menu button { display: flex; align-items: center; gap: 10px; text-align: left; border: 0; background: none; padding: 10px 12px; border-radius: 8px; font-size: 14.5px; color: var(--tinta); cursor: pointer; }
.pub__menu svg { color: var(--suave); flex: none; }
.pub__menu button:hover { background: var(--primario-50); }
.pub__btn.on { color: var(--primario); }
.pub__mini { cursor: default; }

.vacio { color: var(--suave); text-align: center; padding: 30px 0; }
@media (max-width: 420px) { .cab { gap: 16px; } .av { width: 84px; height: 84px; } }
/* Tarjeta de opinión del perfil, versión 2 (más jerarquía, menos plana) */
.pub { gap: 14px; padding: 12px; border: 0; border-radius: 20px; box-shadow: 0 1px 2px rgba(20, 10, 60, .04), 0 8px 24px -14px rgba(20, 10, 60, .18); }
@media (hover: hover) { .pub:hover { box-shadow: 0 1px 2px rgba(20, 10, 60, .05), 0 12px 28px -14px rgba(97, 20, 240, .28); } }
.pub__mini { width: 96px; height: auto; min-height: 128px; align-self: stretch; border-radius: 14px; }
.pub__mini:not(.pub__mini--foto) { background: linear-gradient(145deg, #f6f2ff, #ece4ff); color: #9b7be6; }
.pub__cuerpo { min-height: 128px; grid-template-rows: auto auto auto auto 1fr; gap: 6px; padding: 4px 2px 0 0; }
.pub__meta { order: 0; margin: 0; display: flex; align-items: center; gap: 6px; font-size: 11.5px; letter-spacing: .04em; text-transform: uppercase; }
.pub__meta b { font-weight: 700; color: var(--primario-700); overflow: hidden; text-overflow: ellipsis; }
.pub__punto { flex: none; width: 3px; height: 3px; border-radius: 50%; background: #c4c4cf; }
.pub__lugar { color: var(--suave); text-transform: none; letter-spacing: 0; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; }
.pub__cab { align-items: center; }
.pub__nombre { font-size: 17px; line-height: 1.25; }
.pub__nota { padding: 3px 9px; font-size: 14px; }
.pub__texto { margin: 0; font-size: 14.5px; color: #3d3d4d; }
.pub__acc { gap: 14px; margin-top: 6px; padding-top: 10px; border-top: 1px solid var(--linea-suave); }
.pub__acc .pub__fecha { margin: 0 auto 0 0; font-size: 12.5px; color: var(--tenue, #9a9aa8); }
.pub__dato { font-size: 13.5px; gap: 5px; }
.pub__menu-wrap { margin: 0 -6px 0 0; }
@media (max-width: 420px) { .pub__mini { width: 80px; min-height: 112px; height: auto; } .pub { padding: 11px; gap: 12px; } .pub .pub__cuerpo { min-height: 112px; } .pub__acc { gap: 12px; } }

/* ===== Mismo diseño que «Mi perfil» (maqueta de David, dic. 2026) ===== */
.persona { font-family: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; color: #111116; }
.persona :is(button, input) { font-family: inherit; }
.cab { align-items: flex-start; gap: 27px; }
.av { width: 132px; height: 132px; margin-top: 17px; }
.av--letra { background: linear-gradient(135deg, #62636a 0%, #292a30 100%); color: #f0f0f2; font-family: 'Times New Roman', Times, serif; font-style: italic; font-weight: 700; font-size: 54px; line-height: 1; padding-top: 4px; }
.quien { padding-right: 40px; }
.quien h1 { font-size: 28px; letter-spacing: -1px; }
.arroba { font-size: 16px; color: #9999a1; margin-top: 2px; }
.bio { font-size: 19px; line-height: 1.4; margin: 16px 0; color: #111116; }
.cifras { gap: 36px; margin-top: 16px; }
.bio + .cifras { margin-top: 0; }
.cifra { min-width: 62px; }
.cifra__v { font-size: 22px; font-weight: 750; gap: 6px; color: #111; line-height: 1.2; }
.cifra__v svg { width: 16px; height: 16px; }
.cifra small { font-size: 14px; color: #777780; }
.tabs { margin: 48px 0 0; }
.tab { height: 48px; color: #777780; transition: color .25s ease, transform .3s cubic-bezier(.2, .8, .2, 1); }
.tab:active { transform: scale(.82); }
.tab.on { color: var(--primario, #6510e8); }
.tab.on::after { display: none; }
.pubs { display: flex; flex-direction: column; gap: 32px; margin-top: 32px; }
.tarjeta-enter-active, .tarjeta-appear-active { animation: tarjeta-entra .62s cubic-bezier(.2, .8, .2, 1) both; animation-delay: var(--d, 0ms); }
.tarjeta-leave-active { transition: opacity .3s ease, transform .3s ease; }
.tarjeta-leave-to { opacity: 0; transform: translateY(12px) scale(.985); }
@keyframes tarjeta-entra { from { opacity: 0; transform: translateY(22px) scale(.98); filter: blur(3px); } to { opacity: 1; transform: none; filter: blur(0); } }
.vacio { display: grid; place-items: center; min-height: 150px; font-size: 14px; color: #85858e; animation: vacio-entra .55s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes vacio-entra { 0% { opacity: 0; transform: translateY(14px) scale(.97); } 70% { opacity: 1; transform: translateY(-2px) scale(1.005); } 100% { opacity: 1; transform: none; } }
@media (max-width: 600px) {
  .cab { gap: 20px; }
  .av { width: 112px; height: 112px; margin-top: 10px; }
  .av--letra { font-size: 46px; }
  .quien h1 { font-size: 25px; }
  .bio { font-size: 17px; margin: 12px 0 14px; }
  .cifras { gap: 26px; }
  .tabs { margin-top: 36px; }
  .pubs { gap: 24px; margin-top: 24px; }
}
@media (max-width: 420px) {
  .cab { gap: 16px; }
  .av { width: 92px; height: 92px; margin-top: 8px; }
  .av--letra { font-size: 38px; }
  .quien h1 { font-size: 22px; letter-spacing: -.6px; }
  .arroba { font-size: 14px; }
  .bio { font-size: 15.5px; }
  .cifras { gap: 18px; }
  .cifra { min-width: 0; }
  .cifra__v { font-size: 19px; }
  .cifra small { font-size: 12.5px; }
  .tabs { margin-top: 28px; }
  .pubs { gap: 20px; margin-top: 20px; }
}
/* Celular: cabecera con aire. Foto y nombre arriba; descripción y cifras a todo el ancho debajo, las cifras en una tarjeta */
@media (max-width: 480px) {
  .cab { display: grid; grid-template-columns: 84px minmax(0, 1fr); column-gap: 18px; row-gap: 0; align-items: center; margin-bottom: 6px; }
  .quien { display: contents; }
  .av { grid-row: 1 / 3; width: 84px; height: 84px; margin: 0; }
  .av--letra { font-size: 40px; }
  .cab h1 { grid-column: 2; align-self: end; font-size: 23px; letter-spacing: -.6px; padding-right: 40px; }
  .arroba { grid-column: 2; align-self: start; margin-top: 6px; }
  .bio { grid-column: 1 / -1; margin: 20px 0 0 !important; font-size: 16px; line-height: 1.55; }
  .cifras, .bio + .cifras { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; margin-top: 20px; padding: 14px 4px; background: #fff; border: 1px solid #efedf3; border-radius: 20px; box-shadow: 0 8px 20px -12px rgba(35, 25, 55, .2); }
  .cifra { min-width: 0; gap: 4px; }
  .cifra + .cifra { border-left: 1px solid #f0eef4; }
  .cifra__v { font-size: 20px; gap: 6px; }
  .cifra small { font-size: 12.5px; }
  .tabs { margin-top: 26px; }
}
/* Filtro por categoría: la misma cápsula que «Mi perfil» */
.listas { display: flex; overflow-x: auto; scrollbar-width: none; }
.pill { -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; flex: none; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px; border: 0; border-radius: 99px; background: #fff; font: inherit; font-size: 14px; font-weight: 500; color: var(--texto); cursor: pointer; white-space: nowrap; }
.pill span { font-size: 12.5px; color: var(--suave); }
.pill.on { background: #ececf1; color: var(--tinta); font-weight: 600; }
.pill.on span { color: var(--suave); }
.listas { width: fit-content; max-width: 100%; margin: 28px auto 36px; padding: 7px 14px; gap: 14px; background: #f7f7f9; border-radius: 40px; box-sizing: border-box; }
.pill { height: auto; padding: 10px 12px; background: transparent; color: #66666f; font-size: 16px; font-weight: 500; border-radius: 28px; gap: 0; transition: color .25s ease, background .28s ease, box-shadow .28s ease, transform .28s cubic-bezier(.2, .8, .2, 1); }
.pill:active { transform: scale(.96); }
.pill.on { background: rgba(255, 255, 255, .78); color: #17171b; font-weight: 800; box-shadow: 0 2px 9px rgba(35, 25, 55, .055); }
.pill span, .pill.on span { display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px; margin-left: 8px; border-radius: 50%; background: #e5e5e9; color: #66666f; font-size: 12px; font-weight: 600; }
.pill:focus-visible { outline: 2px solid var(--primario, #6510e8); outline-offset: 3px; }
.listas + .pubs, .listas ~ div > .pubs { margin-top: 0; }
.listas .pill { flex: none; }
@media (max-width: 600px) { .listas { margin: 22px auto 28px; padding: 6px 10px; gap: 6px; } .pill { font-size: 14px; padding: 9px 10px; } .pill span, .pill.on span { width: 18px; height: 18px; margin-left: 5px; font-size: 11px; } }
@media (max-width: 420px) { .listas { padding: 5px 7px; gap: 0; margin: 20px auto 24px; } .pill { font-size: 13px; padding: 8px 7px; } .pill span, .pill.on span { width: 16px; height: 16px; margin-left: 4px; font-size: 10px; } }
/* Cápsula como en la maqueta: casi todo el ancho, categorías repartidas y la elegida solo en negrita (sin fondo) */
.listas { width: calc(100% - 48px); max-width: 1040px; justify-content: space-between; gap: clamp(12px, 2vw, 28px); padding: 8px 30px; margin: 31px auto 39px; }
.listas .pill { padding: 12px 0; }
.listas .pill.on { background: transparent; box-shadow: none; color: #111116; font-weight: 800; }
@media (max-width: 700px) { .listas { width: calc(100% - 24px); gap: clamp(7px, 1.8vw, 14px); padding: 7px 14px; } }
@media (max-width: 600px) { .listas { margin: 22px auto 28px; } .listas .pill { padding: 10px 0; } }
@media (max-width: 420px) { .listas { gap: 12px; padding: 6px 12px; margin: 20px auto 24px; } }
@media (prefers-reduced-motion: reduce) { .tarjeta-enter-active, .tarjeta-appear-active, .vacio { animation: none !important; } .tab { transition: none !important; } }
</style>
