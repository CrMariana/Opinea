<script setup>
// Opinión en formato minimalista: autor, fecha, nota y acciones (útil, comentarios, guardar, compartir como imagen).
// Texto largo (pedido del CEO): hasta CORTE_VER_MAS se ve completo; hasta CORTE_POPUP se abre con «Ver más»;
// si es más largo, «Leer opinión completa» abre un popup. Nunca es infinito: el máximo es MAX_OPINION.
import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import Nota from './Nota.vue'
import TarjetaCompartir from './TarjetaCompartir.vue'
import { estado, alternarMeGusta, alternarLista, comentar, avisar, CORTE_VER_MAS, CORTE_POPUP } from '../store.js'

const props = defineProps({ opinion: { type: Object, required: true }, sobre: { type: Object, default: null } })
const o = computed(() => props.opinion)
const verComentarios = ref(false)
const nuevo = ref('')
const util = computed(() => estado.meGusta.includes(o.value.id))
const enLista = computed(() => estado.listas.includes(o.value.id))
const comentarios = computed(() => o.value.comentarios || [])

// Comentarios agrupados por persona: una fila por autor (con su último comentario)
const agrupados = computed(() => {
  const m = new Map()
  comentarios.value.forEach(c => m.set(c.autor, [...(m.get(c.autor) || []), c]))
  return [...m.values()].map(lista => ({ autor: lista[0].autor, n: lista.length, ultimo: lista[lista.length - 1] }))
})
// Todos los comentarios de una persona en toda la app, del más antiguo al más reciente
const verDeAutor = ref('')
const deAutor = computed(() => {
  if (!verDeAutor.value) return []
  const out = []
  estado.negocios.forEach(n => n.resenas.forEach(r => (r.comentarios || []).forEach(c => {
    if (c.autor === verDeAutor.value) out.push({ ...c, sobre: n.nombre })
  })))
  return out.sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''))
})

// Texto largo
const largo = computed(() => o.value.texto.length <= CORTE_VER_MAS ? 'corto' : o.value.texto.length <= CORTE_POPUP ? 'medio' : 'largo')
const expandido = ref(false)
const verCompleta = ref(false)
const resumido = computed(() => {
  const t = o.value.texto.slice(0, CORTE_VER_MAS - 40)
  return t.slice(0, t.lastIndexOf(' ')).replace(/[.,;:]$/, '') + '…'
})
// Foto: se ve con «Ver foto» en un popup, no ocupa espacio en el feed (pedido del CEO)
const verFoto = ref(false)
const escLarga = e => { if (e.key === 'Escape') { verCompleta.value = false; verFoto.value = false } }
watch([verCompleta, verFoto], ([a, b]) => {
  document.documentElement.style.overflow = a || b ? 'hidden' : ''
  a || b ? window.addEventListener('keydown', escLarga) : window.removeEventListener('keydown', escLarga)
})

// Compartir como imagen (tarjeta para redes)
const verTarjeta = ref(false)
const negocio = computed(() => props.sobre || estado.negocios.find(n => n.resenas.includes(o.value) || n.resenas.some(r => r.id === o.value.id)))

const iniciales = n => n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()
const fecha = iso => {
  const d = new Date(iso)
  const dia = d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }).replace('.', '')
  const hora = d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }).replace(/\s?a\.\s?m\./i, ' AM').replace(/\s?p\.\s?m\./i, ' PM')
  return `${dia} · ${hora}`
}
// Popup de comentarios: Esc lo cierra y el fondo no se desplaza
const listaEl = ref(null)
const inputEl = ref(null)
const alTeclear = e => { if (e.key === 'Escape') verComentarios.value = false }
watch(verComentarios, async v => {
  document.documentElement.style.overflow = v ? 'hidden' : ''
  v ? window.addEventListener('keydown', alTeclear) : window.removeEventListener('keydown', alTeclear)
  // En celular no enfocamos el campo para que el teclado no tape los comentarios
  if (v && matchMedia('(pointer: fine)').matches) { await nextTick(); inputEl.value?.focus({ preventScroll: true }) }
})
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); window.removeEventListener('keydown', escLarga); document.documentElement.style.overflow = '' })

async function enviar() {
  if (!nuevo.value.trim()) return
  comentar(o.value, nuevo.value); nuevo.value = ''
  await nextTick(); listaEl.value?.scrollTo({ top: listaEl.value.scrollHeight, behavior: 'smooth' })
}
function guardar() {
  alternarLista(o.value)
  avisar(enLista.value ? 'Guardada en tu lista' : 'Quitada de tu lista')
}
</script>

<template>
  <article class="op">
    <div class="op__cab">
      <span class="op__av">{{ iniciales(o.autor) }}</span>
      <div class="op__quien">
        <strong>{{ o.autor }}<span v-if="o.propia" class="op__tu">Tú</span></strong>
        <small>{{ fecha(o.fecha) }}</small>
      </div>
      <Nota :valor="o.estrellas" tam="md" />
    </div>

    <RouterLink v-if="sobre" :to="`/negocio/${sobre.id}`" class="op__sobre">sobre <b>{{ sobre.nombre }}</b></RouterLink>
    <p class="op__txt">
      <template v-if="largo === 'corto' || expandido">{{ o.texto }}</template>
      <template v-else>{{ resumido }}</template>
      <button v-if="largo === 'medio'" class="op__mas" :aria-expanded="expandido" @click="expandido = !expandido">{{ expandido ? 'Ver menos' : 'Ver más' }}</button>
      <button v-else-if="largo === 'largo'" class="op__mas" @click="verCompleta = true">Leer opinión completa</button>
    </p>
    <button v-if="o.foto" class="op__verfoto" @click="verFoto = true"><Icono nombre="imagen" :tam="16" /> Ver foto</button>

    <div class="op__acc">
      <button :class="{ on: util }" :aria-pressed="util" aria-label="Marcar como útil" @click="alternarMeGusta(o)">
        <Icono nombre="estrella" :tam="19" :relleno="util" /> {{ o.likes }}
      </button>
      <span class="op__sep"></span>
      <button aria-label="Ver comentarios" @click="verComentarios = true">
        <Icono nombre="chat" :tam="19" /> {{ comentarios.length }}
      </button>
      <template v-if="o.guardados || enLista">
        <span class="op__sep"></span>
        <button :class="{ on: enLista }" :aria-pressed="enLista" aria-label="Guardar en mi lista" @click="guardar">
          <Icono nombre="lista" :tam="19" /> {{ o.guardados }}
        </button>
      </template>
      <button v-else class="op__guardar" aria-label="Guardar en mi lista" @click="guardar"><Icono nombre="lista" :tam="19" /></button>
      <button v-if="negocio" class="op__img" :class="{ solo: !(o.guardados || enLista) }" aria-label="Compartir como imagen" title="Compartir como imagen" @click="verTarjeta = true"><Icono nombre="imagen" :tam="19" /></button>
    </div>

    <TarjetaCompartir v-if="verTarjeta" :opinion="o" :negocio="negocio" @cerrar="verTarjeta = false" />

    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verFoto" class="velo" @click.self="verFoto = false">
          <div class="hoja foto-hoja" role="dialog" aria-modal="true" aria-label="Foto de la opinión">
            <button class="com__x foto-x" aria-label="Cerrar" @click="verFoto = false"><Icono nombre="cerrar" :tam="18" /></button>
            <img :src="o.foto" alt="Foto de la opinión" />
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Opinión muy larga: se lee completa en un popup -->
    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verCompleta" class="velo" @click.self="verCompleta = false">
          <div class="hoja larga" role="dialog" aria-modal="true" aria-labelledby="largaTit">
            <div class="com__cab">
              <h2 id="largaTit">{{ o.autor }} <Nota :valor="o.estrellas" tam="sm" /></h2>
              <button class="com__x" aria-label="Cerrar" @click="verCompleta = false"><Icono nombre="cerrar" :tam="18" /></button>
            </div>
            <p v-if="negocio" class="op__sobre">sobre <b>{{ negocio.nombre }}</b> · {{ fecha(o.fecha) }}</p>
            <div class="larga__txt">{{ o.texto }}</div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Todos los comentarios de una persona, en orden cronológico; el último lleva su avatar -->
    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verDeAutor" class="velo" @click.self="verDeAutor = ''">
          <div class="hoja com" role="dialog" aria-modal="true" aria-label="Comentarios de la persona">
            <div class="com__cab">
              <h2>Comentarios de {{ verDeAutor }} · <span>{{ deAutor.length }}</span></h2>
              <button class="com__x" aria-label="Cerrar" @click="verDeAutor = ''"><Icono nombre="cerrar" :tam="18" /></button>
            </div>
            <div class="com__lista">
              <div v-for="(c, k) in deAutor" :key="c.id + k" class="com__item com__item--persona">
                <span v-if="k === deAutor.length - 1" class="com__av">{{ iniciales(c.autor) }}</span>
                <span v-else class="com__av com__av--vacio"></span>
                <div><small class="com__sobre">sobre {{ c.sobre }}</small><p>{{ c.texto }}</p></div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Comentarios en ventana emergente -->
    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verComentarios" class="velo" @click.self="verComentarios = false">
          <div class="hoja com" role="dialog" aria-modal="true" aria-labelledby="comTitulo">
            <div class="com__cab">
              <h2 id="comTitulo">Comentarios · <span>{{ comentarios.length }}</span></h2>
              <button class="com__x" aria-label="Cerrar" @click="verComentarios = false"><Icono nombre="cerrar" :tam="18" /></button>
            </div>
            <div class="com__op">
              <strong>{{ o.autor }}</strong> <span class="com__nota">{{ o.estrellas }} ★</span>
              <p>{{ o.texto }}</p>
            </div>
            <div ref="listaEl" class="com__lista">
              <div v-for="g in agrupados" :key="g.autor" class="com__item">
                <span class="com__av">{{ iniciales(g.autor) }}</span>
                <div class="com__cuerpo">
                  <strong>{{ g.autor }}</strong>
                  <p>{{ g.ultimo.texto }}</p>
                  <button v-if="g.n > 1" class="com__ver" @click="verDeAutor = g.autor">Ver sus {{ g.n }} comentarios</button>
                </div>
              </div>
              <p v-if="!comentarios.length" class="com__vacio">Aún no hay comentarios. ¡Sé el primero!</p>
            </div>
            <form class="com__form" @submit.prevent="enviar">
              <input ref="inputEl" v-model="nuevo" class="input" placeholder="Escribe un comentario…" aria-label="Escribe un comentario" />
              <button class="btn btn-primario" :disabled="!nuevo.trim()">Enviar</button>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </article>
</template>

<style scoped>
.op { background: #fff; border-radius: 16px; padding: 16px 18px; display: grid; gap: 8px; align-content: start; }
.op__cab { display: flex; align-items: center; gap: 12px; }
.op__av { width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--linea-suave); color: var(--suave); font-weight: 600; font-size: 15px; }
.op__quien { flex: 1; display: grid; min-width: 0; }
.op__quien strong { font-size: 16px; color: var(--tinta); display: flex; align-items: center; gap: 6px; }
.op__quien small { color: var(--suave); font-size: 13px; }
.op__tu { font-size: 11px; font-weight: 600; padding: 1px 6px; border-radius: 5px; background: var(--primario-50); color: var(--primario); }
.op__sobre { font-size: 13px; color: var(--suave); }
.op__sobre b { color: var(--tinta); font-weight: 600; }
.op__txt { font-size: 15.5px; color: var(--tinta); line-height: 1.45; }
.op__verfoto { justify-self: start; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--primario-700); font-weight: 600; font-size: 14px; cursor: pointer; }
.op__verfoto:hover { border-color: var(--primario-200); background: var(--primario-50); }
.foto-hoja { position: relative; max-width: 560px; padding: 12px; }
.foto-hoja img { display: block; width: 100%; max-height: 80dvh; object-fit: contain; border-radius: 12px; }
.foto-x { position: absolute; top: 20px; right: 20px; z-index: 2; box-shadow: var(--sombra-sm); background: rgba(255, 255, 255, .92); }
.op__acc { display: flex; align-items: center; gap: 4px; margin-top: 2px; }
.op__acc button { display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; padding: 6px 8px; margin-left: -8px; border-radius: 8px; font-size: 15px; font-weight: 500; color: var(--texto); cursor: pointer; }
.op__acc button:hover { background: var(--linea-suave); }
.op__acc button.on { color: var(--primario); }
.op__sep { width: 1px; height: 20px; background: var(--linea); margin: 0 10px 0 6px; }
.op__guardar { margin-left: auto !important; color: var(--tenue) !important; }
.op__img { color: var(--tenue) !important; margin-left: auto !important; }
.op__img.solo { margin-left: 0 !important; }
.op__mas { display: inline; border: 0; background: none; padding: 0 0 0 4px; font: inherit; font-weight: 600; color: var(--primario); cursor: pointer; }
.op__mas:hover { text-decoration: underline; }
.larga { display: grid; gap: 10px; max-width: 560px; max-height: min(82dvh, 680px); grid-template-rows: auto auto 1fr; }
.larga h2 { display: flex; align-items: center; gap: 10px; font-size: 18px; }
.larga__txt { overflow-y: auto; white-space: pre-line; font-size: 16px; line-height: 1.6; color: var(--tinta); padding-right: 4px; }
.com { display: grid; gap: 14px; max-width: 480px; max-height: min(80dvh, 640px); grid-template-rows: auto auto 1fr auto; }
.com__cab { display: flex; align-items: center; justify-content: space-between; }
.com__cab h2 { font-size: 18px; }
.com__cab h2 span { font-weight: 400; color: var(--suave); }
.com__x { width: 34px; height: 34px; border: 0; border-radius: 10px; background: var(--linea-suave); display: grid; place-items: center; cursor: pointer; }
.com__op { padding: 12px 14px; border-radius: 12px; background: var(--fondo); font-size: 14.5px; }
.com__op p { color: var(--texto); margin-top: 2px; }
.com__nota { color: var(--suave); font-size: 13px; }
.com__lista { overflow-y: auto; display: grid; align-content: start; gap: 14px; min-height: 80px; }
.com__item { display: flex; gap: 10px; }
.com__item strong { font-size: 14.5px; color: var(--tinta); }
.com__item p { font-size: 14.5px; color: var(--texto); }
.com__av { width: 34px; height: 34px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--linea-suave); color: var(--suave); font-size: 12.5px; font-weight: 600; }
.com__vacio { color: var(--suave); text-align: center; padding: 16px 0; }
.com__form { display: flex; gap: 8px; }
.com__cuerpo { display: grid; gap: 2px; min-width: 0; }
.com__ver { justify-self: start; border: 0; background: none; padding: 2px 0; color: var(--primario); font-weight: 600; font-size: 13.5px; cursor: pointer; }
.com__ver:hover { text-decoration: underline; }
.com__av--vacio { background: transparent; }
.com__sobre { color: var(--suave); font-size: 12.5px; }
</style>
