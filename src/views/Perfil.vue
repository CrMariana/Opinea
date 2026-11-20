<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Icono from '../components/Icono.vue'
import Estrellas from '../components/Estrellas.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import InstalarApp from '../components/InstalarApp.vue'
import Interruptor from '../components/Interruptor.vue'
import { estado, misResenas, negocioPorId, alternarEnPerfil, avisar } from '../store.js'

// Descripción corta y sin enlaces (no es promocional)
const MAX_BIO = 120
const SIN_ENLACES = /(https?:\/\/|www\.|\S+\.(com|pe|org|net|io|app|co|me|info|biz)\b)/gi
const limpiarBio = t => t.replace(SIN_ENLACES, '').slice(0, MAX_BIO)

const pestana = ref('opiniones')
// Llega con ?config=1 desde el botón de perfil: abrimos directo la configuración
const configurando = ref(useRoute().query.config === '1')
const nombre = ref(estado.usuario?.nombre || '')
const bio = ref(estado.usuario?.bio || '')
const mias = computed(() => misResenas())
const publicas = computed(() => mias.value.filter(x => x.resena.enPerfil !== false))
const privadas = computed(() => mias.value.filter(x => x.resena.enPerfil === false))
const seguidos = computed(() => estado.siguiendo.map(negocioPorId).filter(Boolean))

function guardar() {
  if (!nombre.value.trim()) return avisar('Escribe tu nombre')
  estado.usuario = { ...(estado.usuario || {}), nombre: nombre.value.trim(), bio: limpiarBio(bio.value.trim()) }
  configurando.value = false
  avisar('Perfil guardado')
}
function cambiarVisibilidad(r) {
  alternarEnPerfil(r)
  avisar(r.enPerfil === false ? 'Oculta de tu perfil' : 'Visible en tu perfil')
}
const fecha = iso => new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <div class="contenedor perfil">
    <section class="cab">
      <span class="av">{{ (estado.usuario?.nombre || '?')[0].toUpperCase() }}</span>
      <div v-if="estado.usuario && !configurando" class="quien">
        <h1>Hola, {{ estado.usuario.nombre }}</h1>
        <p v-if="estado.usuario.bio" class="bio">{{ estado.usuario.bio }}</p>
        <div class="stats">
          <span><b>{{ publicas.length }}</b> públicas</span>
          <span><b>{{ privadas.length }}</b> ocultas</span>
          <span><b>{{ seguidos.length }}</b> guardados</span>
        </div>
      </div>
      <form v-else-if="!estado.usuario" class="nombre" @submit.prevent="guardar">
        <h1>Crea tu perfil</h1>
        <p>Así firmaremos tus opiniones.</p>
        <div class="fila"><input id="nombrePerfil" v-model="nombre" class="input" placeholder="Tu nombre" aria-label="Tu nombre" /><button class="btn btn-primario">Guardar</button></div>
      </form>
      <form v-else class="nombre" @submit.prevent="guardar">
        <h1>Configurar perfil</h1>
        <input v-model="nombre" class="input" placeholder="Tu nombre" aria-label="Tu nombre" />
        <textarea v-model="bio" class="input" :maxlength="MAX_BIO" rows="2" placeholder="Describe quién eres en pocas palabras" aria-label="Descripción"></textarea>
        <small class="ayuda">{{ MAX_BIO - bio.length }} caracteres · sin enlaces</small>
        <div class="fila"><button class="btn btn-claro" type="button" @click="configurando = false">Cancelar</button><button class="btn btn-primario">Guardar</button></div>
      </form>
      <button v-if="estado.usuario && !configurando" class="config" aria-label="Configurar perfil" title="Configurar perfil" @click="configurando = true"><Icono nombre="tuerca" :tam="20" /></button>
    </section>

    <div class="chips tabs">
      <button class="chip" :class="{ activo: pestana === 'opiniones' }" @click="pestana = 'opiniones'">Mis opiniones ({{ mias.length }})</button>
      <button class="chip" :class="{ activo: pestana === 'guardados' }" @click="pestana = 'guardados'">Guardados ({{ seguidos.length }})</button>
      <button class="chip" :class="{ activo: pestana === 'privacidad' }" @click="pestana = 'privacidad'">Privacidad</button>
    </div>

    <div v-if="pestana === 'opiniones'">
      <div v-if="mias.length" class="lista">
        <!-- Sin encabezado: las opiniones van directo. Ícono de ojo: visible (abierto) u oculta (tachado) -->
        <article v-for="{ resena: o, negocio: n } in mias" :key="o.id" class="op tarjeta" :class="{ oculta: o.enPerfil === false }">
          <RouterLink :to="`/negocio/${n.id}`" class="op__cab"><strong>{{ n.nombre }}</strong><Estrellas :valor="o.estrellas" :tam="15" /></RouterLink>
          <p>{{ o.texto }}</p>
          <div class="op__pie">
            <small>{{ fecha(o.fecha) }} · {{ n.ciudad }}</small>
            <button v-if="o.enPerfil !== false" class="ojo on" aria-label="Ocultar esta opinión de mi perfil" title="Visible en mi perfil. Tocar para ocultar" @click="cambiarVisibilidad(o)"><Icono nombre="ojo" :tam="18" /></button>
            <button v-else class="ojo" aria-label="Mostrar esta opinión en mi perfil" title="Oculta. Tocar para mostrar" @click="cambiarVisibilidad(o)"><Icono nombre="ojoOff" :tam="18" /></button>
          </div>
        </article>
      </div>
      <div v-else class="vacio">
        <Icono nombre="estrella" :tam="36" />
        <p>Todavía no has opinado de nada.</p>
        <RouterLink to="/calificar" class="btn btn-primario">Dar mi primera opinión</RouterLink>
      </div>
    </div>

    <div v-else-if="pestana === 'guardados'">
      <div v-if="seguidos.length" class="grid"><TarjetaNegocio v-for="n in seguidos" :key="n.id" :negocio="n" /></div>
      <div v-else class="vacio">
        <Icono nombre="corazon" :tam="36" />
        <p>Activa la campana en cualquier tema o lugar para seguirlo.</p>
        <RouterLink to="/buscar" class="btn btn-primario">Explorar</RouterLink>
      </div>
    </div>

    <div v-else class="priv">
      <Interruptor v-model="estado.mostrarEnPerfilPorDefecto" etiqueta="Mostrar mis nuevas opiniones en mi perfil"
        ayuda="Puedes cambiarlo en cada opinión al publicarla o después con el ícono del ojo." />
      <p class="nota"><Icono nombre="escudo" :tam="16" /> Las opiniones ocultas siguen apareciendo en su página, pero no se listan en tu perfil público.</p>
    </div>

    <div style="margin-top:30px"><InstalarApp variante="tarjeta" /></div>
  </div>
</template>

<style scoped>
.perfil { padding-top: 26px; padding-bottom: 40px; max-width: 900px; }
.cab { display: flex; align-items: center; gap: 18px; margin-bottom: 22px; position: relative; background: #fff; border-radius: 20px; border: 1px solid var(--linea-suave); box-shadow: var(--sombra-md); padding: 22px 24px; }
.av { width: 76px; height: 76px; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 30px; font-weight: 800; color: #fff; background: var(--degradado); box-shadow: 0 0 0 5px var(--primario-50), 0 10px 24px -10px rgba(97, 20, 240, .6); }
.stats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.stats span { padding: 6px 12px; border-radius: 99px; background: var(--fondo); color: var(--suave); font-size: 13.5px; }
.stats b { color: var(--tinta); font-weight: 800; margin-right: 2px; }
.quien { flex: 1; min-width: 0; }
.cab h1 { font-size: 26px; font-weight: 800; }
.cab p { color: var(--suave); }
.bio { color: var(--texto) !important; margin: 2px 0 4px; }
.config { position: absolute; top: 0; right: 0; width: 40px; height: 40px; border: 0; border-radius: 12px; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.config:hover { background: var(--linea); }
.nombre { flex: 1; display: grid; gap: 6px; }
.nombre textarea { resize: none; }
.ayuda { color: var(--suave); font-size: 12.5px; justify-self: end; }
.fila { display: flex; gap: 8px; margin-top: 4px; justify-content: flex-end; }
.fila .input { flex: 1; }
.tabs { margin-bottom: 16px; }
.lista { display: grid; gap: 10px; }
.op { padding: 16px; display: grid; gap: 8px; transition: opacity .2s ease; }
.op.oculta { opacity: .65; }
.op__cab { display: flex; justify-content: space-between; gap: 10px; }
.op__cab strong { color: var(--tinta); }
.op__pie { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.op small { color: var(--suave); }
.ojo { width: 38px; height: 38px; border: 0; border-radius: 10px; background: var(--linea-suave); color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.ojo.on { color: var(--primario); background: var(--primario-50); }
.ojo:hover { filter: brightness(.96); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.vacio { display: grid; justify-items: center; gap: 12px; padding: 40px 20px; text-align: center; color: var(--suave); background: #fff; border-radius: 12px; border: 1px solid var(--linea); }
.priv { display: grid; gap: 12px; }
.nota { display: flex; gap: 8px; align-items: flex-start; color: var(--suave); font-size: 14px; }
.nota svg { color: var(--primario); flex: none; margin-top: 2px; }
</style>
