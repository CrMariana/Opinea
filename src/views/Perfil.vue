<script setup>
import { ref, computed } from 'vue'
import Icono from '../components/Icono.vue'
import Estrellas from '../components/Estrellas.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import InstalarApp from '../components/InstalarApp.vue'
import Interruptor from '../components/Interruptor.vue'
import { estado, misResenas, negocioPorId, alternarEnPerfil, avisar } from '../store.js'

const pestana = ref('opiniones')
const nombre = ref(estado.usuario?.nombre || '')
const mias = computed(() => misResenas())
const publicas = computed(() => mias.value.filter(x => x.resena.enPerfil !== false).length)
const seguidos = computed(() => estado.siguiendo.map(negocioPorId).filter(Boolean))

function guardar() {
  if (!nombre.value.trim()) return avisar('Escribe tu nombre')
  estado.usuario = { ...(estado.usuario || {}), nombre: nombre.value.trim() }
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
      <div v-if="estado.usuario">
        <h1>Hola, {{ estado.usuario.nombre }}</h1>
        <p>{{ publicas }} de {{ mias.length }} opiniones visibles en tu perfil · {{ seguidos.length }} guardados</p>
      </div>
      <form v-else class="nombre" @submit.prevent="guardar">
        <h1>Crea tu perfil</h1>
        <p>Así firmaremos tus opiniones.</p>
        <div class="fila"><input id="nombrePerfil" v-model="nombre" class="input" placeholder="Tu nombre" aria-label="Tu nombre" /><button class="btn btn-primario">Guardar</button></div>
      </form>
    </section>

    <div class="chips tabs">
      <button class="chip" :class="{ activo: pestana === 'opiniones' }" @click="pestana = 'opiniones'">Mis opiniones ({{ mias.length }})</button>
      <button class="chip" :class="{ activo: pestana === 'guardados' }" @click="pestana = 'guardados'">Guardados ({{ seguidos.length }})</button>
      <button class="chip" :class="{ activo: pestana === 'privacidad' }" @click="pestana = 'privacidad'">Privacidad</button>
    </div>

    <div v-if="pestana === 'opiniones'">
      <div v-if="mias.length" class="lista">
        <article v-for="{ resena: o, negocio: n } in mias" :key="o.id" class="op tarjeta" :class="{ oculta: o.enPerfil === false }">
          <RouterLink :to="`/negocio/${n.id}`" class="op__cab"><strong>{{ n.nombre }}</strong><Estrellas :valor="o.estrellas" :tam="15" /></RouterLink>
          <p>{{ o.texto }}</p>
          <div class="op__pie">
            <small>{{ fecha(o.fecha) }} · {{ n.ciudad }}</small>
            <button class="vis" :class="{ on: o.enPerfil !== false }" :aria-pressed="o.enPerfil !== false" @click="cambiarVisibilidad(o)">
              <span class="vis__pista"><span class="vis__bola"></span></span>
              {{ o.enPerfil !== false ? 'Visible en mi perfil' : 'Oculta de mi perfil' }}
            </button>
          </div>
        </article>
      </div>
      <div v-else class="vacio">
        <Icono nombre="estrella" :tam="36" />
        <p>Todavía no has calificado ningún lugar.</p>
        <RouterLink to="/calificar" class="btn btn-primario">Calificar mi primer lugar</RouterLink>
      </div>
    </div>

    <div v-else-if="pestana === 'guardados'">
      <div v-if="seguidos.length" class="grid"><TarjetaNegocio v-for="n in seguidos" :key="n.id" :negocio="n" /></div>
      <div v-else class="vacio">
        <Icono nombre="corazon" :tam="36" />
        <p>Toca el corazón en cualquier lugar para guardarlo aquí.</p>
        <RouterLink to="/buscar" class="btn btn-primario">Explorar lugares</RouterLink>
      </div>
    </div>

    <div v-else class="priv">
      <Interruptor v-model="estado.mostrarEnPerfilPorDefecto" etiqueta="Mostrar mis nuevas opiniones en mi perfil"
        ayuda="Puedes cambiarlo en cada opinión al publicarla o después desde “Mis opiniones”." />
      <p class="nota"><Icono nombre="escudo" :tam="16" /> Las opiniones ocultas siguen apareciendo en la página del lugar, pero no se listan en tu perfil público.</p>
    </div>

    <div style="margin-top:30px"><InstalarApp variante="tarjeta" /></div>
  </div>
</template>

<style scoped>
.perfil { padding-top: 26px; padding-bottom: 40px; max-width: 900px; }
.cab { display: flex; align-items: center; gap: 16px; margin-bottom: 22px; }
.av { width: 72px; height: 72px; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 30px; font-weight: 800; color: #fff; background: var(--degradado); }
.cab h1 { font-size: 26px; font-weight: 800; }
.cab p { color: var(--suave); }
.nombre { flex: 1; display: grid; gap: 4px; }
.fila { display: flex; gap: 8px; margin-top: 8px; }
.tabs { margin-bottom: 16px; }
.lista { display: grid; gap: 10px; }
.op { padding: 16px; display: grid; gap: 8px; transition: opacity .2s ease; }
.op.oculta { opacity: .65; }
.op__cab { display: flex; justify-content: space-between; gap: 10px; }
.op__cab strong { color: var(--tinta); }
.op__pie { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.op small { color: var(--suave); }
.vis { display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; cursor: pointer; font-weight: 700; font-size: 13.5px; color: var(--suave); padding: 4px 0; }
.vis.on { color: var(--primario-700); }
.vis__pista { width: 38px; height: 22px; border-radius: 99px; background: #d4d4e0; position: relative; transition: background .2s ease; }
.vis__bola { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .2s ease; }
.vis.on .vis__pista { background: var(--primario); }
.vis.on .vis__bola { transform: translateX(16px); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.vacio { display: grid; justify-items: center; gap: 12px; padding: 40px 20px; text-align: center; color: var(--suave); background: #fff; border-radius: 12px; border: 1px solid var(--linea); }
.priv { display: grid; gap: 12px; }
.nota { display: flex; gap: 8px; align-items: flex-start; color: var(--suave); font-size: 14px; }
.nota svg { color: var(--primario); flex: none; margin-top: 2px; }
</style>
