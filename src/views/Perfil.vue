<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Icono from '../components/Icono.vue'
import Estrellas from '../components/Estrellas.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import Interruptor from '../components/Interruptor.vue'
import { categoriaPorId } from '../data/categorias.js'
import { estado, misResenas, negocioPorId, alternarEnPerfil, avisar } from '../store.js'

// Descripción corta y sin enlaces (no es promocional)
const MAX_BIO = 120
const SIN_ENLACES = /(https?:\/\/|www\.|\S+\.(com|pe|org|net|io|app|co|me|info|biz)\b)/gi
const limpiarBio = t => t.replace(SIN_ENLACES, '').slice(0, MAX_BIO)

const pestana = ref('opiniones')
// Sin perfil creado, o con ?config=1 desde la tarjeta de perfil: abrimos directo la configuración
const configurando = ref(!estado.usuario || useRoute().query.config === '1')
const nombre = ref(estado.usuario?.nombre || '')
const apellido = ref(estado.usuario?.apellido || '')
const nacimiento = ref(estado.usuario?.nacimiento || '')
const bio = ref(estado.usuario?.bio || '')
const foto = ref(estado.usuario?.foto || '')
const mias = computed(() => misResenas())
const publicas = computed(() => mias.value.filter(x => x.resena.enPerfil !== false))
const privadas = computed(() => mias.value.filter(x => x.resena.enPerfil === false))
const seguidos = computed(() => estado.siguiendo.map(negocioPorId).filter(Boolean))
const inicial = computed(() => (estado.usuario?.nombre || '?')[0].toUpperCase())

// Foto de perfil: se reduce a 256 px para que pese poco
function cambiarFoto(e) {
  const archivo = e.target.files?.[0]
  if (!archivo) return
  const img = new Image()
  img.onload = () => {
    const lado = 256, k = Math.min(lado / img.width, lado / img.height)
    const w = img.width * k, h = img.height * k
    const c = document.createElement('canvas'); c.width = lado; c.height = lado
    c.getContext('2d').drawImage(img, (lado - w) / 2, (lado - h) / 2, w, h)
    foto.value = c.toDataURL('image/jpeg', 0.85)
    URL.revokeObjectURL(img.src)
  }
  img.src = URL.createObjectURL(archivo)
}

function guardar() {
  if (!nombre.value.trim()) return avisar('Escribe tu nombre')
  estado.usuario = {
    ...(estado.usuario || {}),
    nombre: nombre.value.trim(), apellido: apellido.value.trim(), nacimiento: nacimiento.value,
    bio: limpiarBio(bio.value.trim()), foto: foto.value
  }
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
    <section class="cab" :class="{ 'cab--form': configurando }">
      <span v-if="!configurando" class="av"><img v-if="estado.usuario?.foto" :src="estado.usuario.foto" alt="Foto de perfil" /><template v-else>{{ inicial }}</template></span>
      <div v-if="estado.usuario && !configurando" class="quien">
        <h1>{{ estado.usuario.nombre }}<template v-if="estado.usuario.apellido"> {{ estado.usuario.apellido }}</template></h1>
        <p v-if="estado.usuario.bio" class="bio">{{ estado.usuario.bio }}</p>
      </div>
      <form v-else class="nombre" @submit.prevent="guardar">
        <h1>{{ estado.usuario ? 'Configurar perfil' : 'Crea tu perfil' }}</h1>
        <p v-if="!estado.usuario">Así firmaremos tus opiniones.</p>
        <label class="foto-cambiar">
          <span class="foto-cambiar__av"><img v-if="foto" :src="foto" alt="" /><template v-else>{{ (nombre || '?')[0].toUpperCase() }}</template></span>
          <span>Cambiar foto</span>
          <input type="file" accept="image/*" class="sr" @change="cambiarFoto" />
        </label>
        <div class="dos">
          <input v-model="nombre" class="input" placeholder="Nombre" aria-label="Nombre" />
          <input v-model="apellido" class="input" placeholder="Apellido" aria-label="Apellido" />
        </div>
        <label class="etq">Fecha de nacimiento
          <input v-model="nacimiento" type="date" class="input" :max="new Date().toISOString().slice(0, 10)" />
        </label>
        <textarea v-model="bio" class="input" :maxlength="MAX_BIO" rows="2" placeholder="Describe quién eres en pocas palabras" aria-label="Descripción breve"></textarea>
        <small class="ayuda">{{ MAX_BIO - bio.length }} caracteres · sin enlaces</small>
        <div class="fila">
          <button v-if="estado.usuario" class="btn btn-claro" type="button" @click="configurando = false">Cancelar</button>
          <button class="btn btn-primario">Guardar</button>
        </div>
      </form>
      <button v-if="!configurando" class="config" aria-label="Configurar perfil" title="Configurar perfil" @click="configurando = true"><Icono nombre="tuerca" :tam="20" /></button>
    </section>

    <div class="chips tabs">
      <button class="tab-texto" :class="{ activo: pestana === 'opiniones' }" @click="pestana = 'opiniones'">Mis opiniones ({{ mias.length }})</button>
      <button class="chip" :class="{ activo: pestana === 'guardados' }" @click="pestana = 'guardados'">Guardados ({{ seguidos.length }})</button>
      <button class="chip" :class="{ activo: pestana === 'privacidad' }" @click="pestana = 'privacidad'">Privacidad</button>
      <p v-if="pestana === 'opiniones'" class="conteo"><b>{{ publicas.length }}</b> públicas · <b>{{ privadas.length }}</b> ocultas</p>
    </div>

    <div v-if="pestana === 'opiniones'">
      <div v-if="mias.length" class="lista">
        <!-- Sin encabezado: las opiniones van directo. Ícono de ojo: visible (abierto) u oculta (tachado) -->
        <article v-for="{ resena: o, negocio: n } in mias" :key="o.id" class="op tarjeta" :class="{ oculta: o.enPerfil === false }">
          <RouterLink :to="`/negocio/${n.id}`" class="op__cab">
            <span class="op__cosa">
              <span class="op__cat" :style="{ color: categoriaPorId[n.categoria]?.color }"><Icono :nombre="categoriaPorId[n.categoria]?.icono || 'estrella'" :tam="17" /></span>
              <span><strong>{{ n.nombre }}</strong><small>{{ categoriaPorId[n.categoria]?.nombre }}</small></span>
            </span>
            <span class="op__nota">{{ o.estrellas }} <Icono nombre="estrella" :tam="15" :relleno="true" /></span>
          </RouterLink>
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
.config { position: absolute; top: 16px; right: 16px; width: 40px; height: 40px; border: 0; border-radius: 12px; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.config:hover { background: var(--linea); }
.cab--form { display: block; }
.nombre { flex: 1; display: grid; gap: 10px; padding-right: 44px; }
.av img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.dos { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.etq { display: grid; gap: 4px; font-size: 13.5px; color: var(--suave); font-weight: 600; }
.foto-cambiar { display: flex; align-items: center; gap: 14px; cursor: pointer; color: var(--primario-700); font-weight: 700; }
.foto-cambiar__av { width: 84px; height: 84px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--degradado); color: #fff; font-weight: 800; font-size: 30px; flex: none; box-shadow: 0 0 0 5px var(--primario-50); }
.foto-cambiar__av img { width: 100%; height: 100%; object-fit: cover; }
.sr { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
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
/* Botón del ojo discreto: solo gris, sin recuadro */
.ojo { width: 34px; height: 34px; border: 0; border-radius: 10px; background: none; color: var(--tenue); display: grid; place-items: center; cursor: pointer; }
.ojo.on { color: var(--suave); }
.op__cosa { display: flex; align-items: center; gap: 10px; min-width: 0; }
.op__cat { width: 36px; height: 36px; flex: none; border-radius: 10px; background: var(--fondo); display: grid; place-items: center; }
.op__cosa small { display: block; color: var(--suave); font-size: 12.5px; }
.op__nota { display: inline-flex; align-items: center; gap: 4px; flex: none; color: var(--estrella); font-weight: 800; font-size: 16px; }
.op__nota svg { color: var(--estrella); }
.tab-texto { border: 0; background: none; padding: 6px 2px; color: var(--suave); font-weight: 600; text-decoration: underline; text-underline-offset: 5px; text-decoration-color: var(--linea); cursor: pointer; }
.tab-texto.activo { color: var(--tinta); text-decoration-color: var(--tinta); }
.conteo { color: var(--suave); font-size: 14px; margin: 0 0 0 auto; align-self: center; white-space: nowrap; }
.conteo b { color: var(--tinta); }
.ojo:hover { filter: brightness(.96); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.vacio { display: grid; justify-items: center; gap: 12px; padding: 40px 20px; text-align: center; color: var(--suave); background: #fff; border-radius: 12px; border: 1px solid var(--linea); }
.priv { display: grid; gap: 12px; }
.nota { display: flex; gap: 8px; align-items: flex-start; color: var(--suave); font-size: 14px; }
.nota svg { color: var(--primario); flex: none; margin-top: 2px; }
</style>
