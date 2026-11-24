<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import TextoMenciones from '../components/TextoMenciones.vue'
import Estrellas from '../components/Estrellas.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import Interruptor from '../components/Interruptor.vue'
import SelectorFecha from '../components/SelectorFecha.vue'
import { categoriaPorId } from '../data/categorias.js'
import { estado, misResenas, negocioPorId, alternarEnPerfil, alternarComentarios, avisar } from '../store.js'
import { conPunto, textoReal } from '../lib/texto.js'

// Menú (⋯) y «Ver más» de cada publicación
const menuId = ref(null)
const expandidos = ref({})
function accion(fn, o) { fn(o); menuId.value = null }
const router = useRouter()
// Tocar una publicación lleva directo a esa opinión en su lugar (el menú de tres puntos no navega)
function irA(e, n, o) { if (e.target.closest('.pub__menu-wrap')) return; router.push(`/negocio/${n.id}#op-${o.id}`) }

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
// «Ocultos»: las opiniones ocultas del perfil se ven aparte
const verOcultos = ref(false)
const lista = computed(() => verOcultos.value ? privadas.value : publicas.value)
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
// Nombres escritos todo en mayúsculas se muestran como «Mariana Cristóbal» (más legible)
const bonito = t => {
  const v = (t || '').trim()
  if (!v || v !== v.toUpperCase() || v === v.toLowerCase()) return v
  return v.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
}
</script>

<template>
  <div class="contenedor perfil">
    <section class="cab" :class="{ 'cab--form': configurando }">
      <span v-if="!configurando" class="av"><img v-if="estado.usuario?.foto" :src="estado.usuario.foto" alt="Foto de perfil" /><template v-else>{{ inicial }}</template></span>
      <div v-if="estado.usuario && !configurando" class="quien">
        <h1>{{ [bonito(estado.usuario.nombre), bonito(estado.usuario.apellido)].filter(Boolean).join(' ') }}</h1>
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
          <label class="etq">Nombre
            <input v-model="nombre" class="input" placeholder="Tu nombre" />
          </label>
          <label class="etq">Apellido
            <input v-model="apellido" class="input" placeholder="Tu apellido" />
          </label>
        </div>
        <div class="etq">Fecha de nacimiento
          <SelectorFecha v-model="nacimiento" :max="new Date().toISOString().slice(0, 10)" placeholder="Elige tu fecha" aria="Fecha de nacimiento" />
        </div>
        <label class="etq">Descripción breve
          <textarea v-model="bio" class="input" :maxlength="MAX_BIO" rows="2" placeholder="Describe quién eres en pocas palabras"></textarea>
        </label>
        <small class="ayuda">{{ MAX_BIO - bio.length }} caracteres · sin enlaces</small>
        <div class="fila">
          <button v-if="estado.usuario" class="btn btn-claro" type="button" @click="configurando = false">Cancelar</button>
          <button class="btn btn-primario">Guardar</button>
        </div>
      </form>
      <button v-if="!configurando" class="config" aria-label="Configurar perfil" title="Configurar perfil" @click="configurando = true"><Icono nombre="tuerca" :tam="17" /></button>
    </section>

    <div class="chips tabs">
      <button type="button" class="sec-titulo sec-tab" :class="{ on: !verOcultos }" @click="verOcultos = false"><Icono nombre="chat" :tam="17" /> Mis opiniones <span class="sec-titulo__n">· {{ publicas.length }}</span></button>
      <button type="button" class="sec-tab ocultos" :class="{ on: verOcultos }" @click="verOcultos = !verOcultos"><Icono nombre="ojo" :tam="16" /> Ocultos <span class="sec-titulo__n">· {{ privadas.length }}</span></button>
    </div>

    <div v-if="pestana === 'opiniones'">
      <div v-if="lista.length" class="pubs">
        <!-- Publicaciones compactas: ícono de la categoría, nombre, fecha, estrellas y texto -->
        <article v-for="{ resena: o, negocio: n } in lista" :key="o.id" class="pub" :class="{ oculta: o.enPerfil === false }" @click="irA($event, n, o)">
          <span class="pub__ic" :style="{ background: (categoriaPorId[n.categoria]?.color || '#6114f0') + '14', color: categoriaPorId[n.categoria]?.color || 'var(--primario)' }">
            <Icono :nombre="categoriaPorId[n.categoria]?.icono || 'estrella'" :tam="20" />
          </span>
          <div class="pub__cuerpo">
            <div class="pub__cab">
              <RouterLink :to="`/negocio/${n.id}`" class="pub__nombre">{{ n.nombre }}</RouterLink>
              <!-- Mismo estilo de la app: número y una estrella -->
              <span class="pub__puntaje"><Nota :valor="o.estrellas" tam="md" /></span>
              <div class="pub__menu-wrap">
                <button class="pub__puntos" aria-label="Opciones de mi publicación" @click="menuId = menuId === o.id ? null : o.id"><Icono nombre="puntos" :tam="18" /></button>
                <div v-if="menuId === o.id" class="pub__menu">
                  <button @click="accion(alternarEnPerfil, o)">{{ o.enPerfil === false ? 'Mostrar en mi perfil' : 'Ocultar de mi perfil' }}</button>
                  <button @click="accion(alternarComentarios, o)">{{ o.comentariosCerrados ? 'Abrir comentarios' : 'Cerrar comentarios' }}</button>
                </div>
              </div>
            </div>
            <p class="pub__meta">{{ categoriaPorId[n.categoria]?.nombre }} · {{ fecha(o.fecha) }}</p>
            <p v-if="textoReal(o.texto)" class="pub__texto" :class="{ corto: !expandidos[o.id] && textoReal(o.texto).length > 140 }"><TextoMenciones :texto="conPunto(textoReal(o.texto))" :menciones="o.menciones" /></p>
            <button v-if="textoReal(o.texto).length > 140" class="pub__mas" @click="expandidos[o.id] = !expandidos[o.id]">{{ expandidos[o.id] ? 'Ver menos' : 'Ver más' }}</button>
            <small v-if="o.enPerfil === false" class="pub__oculta">Oculta de tu perfil</small>
          </div>
        </article>
      </div>
      <div v-else-if="verOcultos" class="vacio">
        <Icono nombre="ojoOff" :tam="32" />
        <p class="vacio__txt">No tienes opiniones ocultas.</p>
      </div>
      <div v-else-if="mias.length" class="vacio">
        <Icono nombre="ojoOff" :tam="32" />
        <p class="vacio__txt">Todas tus opiniones están ocultas. Míralas en «Ocultos».</p>
      </div>
      <div v-else class="vacio">
        <Icono nombre="estrella" :tam="36" />
        <p><b>0 opiniones</b></p>
        <p class="vacio__txt">Todavía no has opinado de nada.</p>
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
.quien { flex: 1; min-width: 0; padding-right: 48px; }
/* Nombre: solo se corta entre palabras (nunca a mitad de una) */
.cab h1 { font-size: 22px; font-weight: 800; min-width: 0; overflow-wrap: break-word; word-break: normal; hyphens: manual; line-height: 1.2; }
.bio { overflow-wrap: anywhere; }
.av { min-width: 0; }
@media (max-width: 420px) { .cab { gap: 12px; padding: 18px; } .av { width: 60px; height: 60px; font-size: 24px; } .cab h1 { font-size: 22px; } .config { top: 12px; right: 12px; } }
.cab p { color: var(--suave); }
.bio { color: var(--texto) !important; margin: 2px 0 4px; }
.config { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; border: 0; border-radius: 12px; background: none; color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.config:hover { background: var(--linea-suave); }
.cab--form { display: block; }
.nombre { flex: 1; display: grid; gap: 16px; padding-right: 44px; }
.cab--form .nombre { padding-right: 0; }
.av img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.dos { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.etq { display: grid; gap: 6px; font-size: 13.5px; color: var(--suave); font-weight: 600; }
.foto-cambiar { display: flex; align-items: center; gap: 14px; cursor: pointer; color: var(--primario-700); font-weight: 700; }
.foto-cambiar__av { width: 84px; height: 84px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--degradado); color: #fff; font-weight: 800; font-size: 30px; flex: none; box-shadow: 0 0 0 5px var(--primario-50); }
.foto-cambiar__av img { width: 100%; height: 100%; object-fit: cover; }
.sr { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.nombre textarea { resize: none; }
.ayuda { color: var(--suave); font-size: 12.5px; justify-self: end; }
.fila { display: flex; gap: 8px; margin-top: 4px; justify-content: flex-end; }
.fila .input { flex: 1; }
.tabs { margin-bottom: 16px; flex-wrap: wrap; align-items: center; row-gap: 8px; }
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
/* Título de sección con el mismo estilo tenue de «Tendencias» */
.sec-titulo { display: flex; align-items: center; gap: 7px; margin: 0; font-size: 16px; font-weight: 600; color: var(--suave); }
.sec-titulo svg { color: var(--suave); }
.sec-titulo__n { font-weight: 500; }
/* Pestañas «Mis opiniones» y «Ocultos» */
.sec-tab { display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 12px; margin: 0; border: 0; border-radius: 99px; background: none; font: inherit; font-size: 15px; font-weight: 600; color: var(--suave); cursor: pointer; }
.sec-tab:first-child { padding-left: 2px; }
.sec-tab svg { color: currentColor; }
.sec-tab.on { color: var(--tinta); }
.sec-tab.ocultos { background: #fff; box-shadow: 0 0 0 1px var(--linea), 0 1px 2px rgba(20, 10, 60, .05); }
.sec-tab.ocultos.on { background: var(--primario-50); color: var(--primario-700); box-shadow: 0 0 0 1px var(--primario-200); }
.tab-texto { flex: none; white-space: nowrap; border: 0; background: none; padding: 6px 2px; color: var(--suave); font-weight: 600; text-decoration: underline; text-underline-offset: 5px; text-decoration-color: var(--linea); cursor: pointer; }
.tab-texto.activo { color: var(--tinta); text-decoration-color: var(--tinta); }
.conteo { color: var(--suave); font-size: 14px; margin: 0 0 0 auto; align-self: center; white-space: nowrap; }
/* Pestañas adaptables: en celular el contador baja a su propia línea */
@media (max-width: 640px) { .conteo { width: 100%; margin: 0; white-space: normal; } }
.conteo b { color: var(--tinta); }
.vacio__txt { color: var(--suave); }
.ojo:hover { filter: brightness(.96); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.vacio { display: grid; justify-items: center; gap: 12px; padding: 40px 20px; text-align: center; color: var(--suave); background: #fff; border-radius: 12px; border: 1px solid var(--linea); }
.priv { display: grid; gap: 12px; }


/* Publicaciones compactas del perfil */
.pubs { display: grid; gap: 12px; }
.pub { display: flex; gap: 14px; padding: 16px; background: #fff; border: 1px solid var(--linea); border-radius: 18px; box-shadow: var(--sombra-sm); cursor: pointer; }
.pub:hover { background: var(--fondo); }

.pub.oculta { opacity: .65; }
.pub__ic { width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center; }
.pub__cuerpo { flex: 1; min-width: 0; display: grid; gap: 4px; }
.pub__cab { display: flex; align-items: flex-start; gap: 8px; }
.pub__nombre { flex: 1; min-width: 0; font-weight: 700; font-size: 15.5px; color: var(--tinta); overflow-wrap: anywhere; white-space: normal; line-height: 1.3; }
.pub__meta { color: var(--suave); font-size: 13px; }
.pub__estrellas { display: flex; gap: 1px; flex: none; font-size: 15px; line-height: 1; color: #d9d9e3; }
/* Puntaje: estrellas y debajo el número, alineados a la derecha */
.pub__puntaje { flex: none; align-self: flex-start; }
.pub__num { font-size: 18px; font-weight: 800; line-height: 1; color: var(--tinta); }
.pub__estrellas .on { color: var(--estrella); }
.pub__texto { color: var(--texto); font-size: 15px; line-height: 1.45; margin-top: 2px; overflow-wrap: anywhere; }
.pub__texto.corto { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.pub__mas { justify-self: start; border: 0; background: none; padding: 0; color: var(--primario); font-weight: 700; font-size: 14px; cursor: pointer; }
.pub__oculta { color: var(--suave); font-weight: 600; }
.pub__menu-wrap { position: relative; flex: none; }
.pub__puntos { border: 0; background: none; color: var(--suave); padding: 4px; border-radius: 8px; cursor: pointer; display: grid; }
.pub__puntos:hover { background: var(--linea-suave); }
.pub__menu { position: absolute; right: 0; top: calc(100% + 4px); z-index: 20; min-width: 220px; display: grid; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.pub__menu button { text-align: left; border: 0; background: none; padding: 10px 12px; border-radius: 8px; font-size: 14.5px; color: var(--tinta); cursor: pointer; }
.pub__menu button:hover { background: var(--primario-50); }
</style>
