<script setup>
// Calificar, tan simple como Califika (pedido del CEO):
// 1) "¿Qué quieres calificar?" → buscas; si no existe, "+ Crear «…»" lo crea por defecto.
// 2) Estrellas. 3) Comentario opcional y publicar. Sin barra de pasos ni campos de más.
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import TarjetaCompartir from './TarjetaCompartir.vue'
import { estado, negocioPorId, agregarResena, crearNegocio, avisar, ciudadActual, modalCalificar, cerrarCalificar, resumen, MAX_OPINION } from '../store.js'
import { categoriaPorId, CATEGORIAS } from '../data/categorias.js'
import { normalizar, analizar } from '../lib/buscar.js'

const router = useRouter()
const alTeclear = e => { if (e.key === 'Escape') cerrarCalificar() }
const campoQ = ref(null)
onMounted(() => {
  window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden'
  // Pedido del CEO: el teclado aparece de frente, sin tener que tocar el campo otra vez
  if (!negocio.value) nextTick(() => campoQ.value?.focus())
})
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })

const idInicial = modalCalificar.id
const negocio = ref(idInicial ? negocioPorId(idInicial) || null : null)
const paso = ref(negocio.value ? 2 : 1)

// Paso 1: buscar o crear
const q = ref(modalCalificar.nuevo)
const consulta = computed(() => q.value.trim())
const encontrados = computed(() => {
  const t = normalizar(consulta.value)
  if (t.length < 2) return []
  return estado.negocios.filter(n => normalizar(`${n.nombre} ${n.ciudad}`).includes(t))
    .sort((a, b) => resumen(b).total - resumen(a).total).slice(0, 5)
})
// Si ya existe con el mismo nombre exacto no ofrecemos crearlo otra vez
const existeIgual = computed(() => encontrados.value.some(n => normalizar(n.nombre) === normalizar(consulta.value)))
const meta = n => n.tipo === 'lugar' ? `${n.distrito ? n.distrito + ', ' : ''}${n.ciudad}` : 'Tema'
const tipo = n => categoriaPorId[n.categoria].nombre

function elegir(n) { negocio.value = n; paso.value = 2 }
function crear() {
  // Se crea por defecto: deducimos el rubro y la ciudad de lo que escribió ("cevichería en Piura")
  const a = analizar(consulta.value)
  const cat = a.categoria || categoriaPorId.vida
  negocio.value = crearNegocio({
    nombre: consulta.value, categoria: cat.id, sub: a.sub?.id || cat.subcategorias[0].id,
    ciudad: a.ciudad || ciudadActual.value || 'Lima', distrito: ''
  })
  paso.value = 2
}

// Paso 2: estrellas
const estrellas = ref(0)
const hover = ref(0)
const etiquetas = computed(() => negocio.value?.tipo === 'lugar'
  ? ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', '¡Excelente!']
  : ['', 'Lo odio', 'No me gusta', 'Normal', 'Me gusta', '¡Me encanta!'])
const campoTexto = ref(null)
function ponerEstrellas(n) {
  estrellas.value = n
  setTimeout(async () => { paso.value = 3; await nextTick(); if (matchMedia('(pointer: fine)').matches) campoTexto.value?.focus() }, 300)
}

// Paso 3: categoría (con su ícono), comentario (opcional) y foto
const catSel = computed(() => categoriaPorId[negocio.value?.categoria] || categoriaPorId.vida)
const mostrarCats = ref(false)
function cambiarCategoria(c) {
  negocio.value.categoria = c.id
  negocio.value.tipo = c.tipo
  negocio.value.sub = c.subcategorias[0].id
  mostrarCats.value = false
}
const texto = ref('')
const fotoData = ref('')
const enPerfil = ref(estado.mostrarEnPerfilPorDefecto)
const restantes = computed(() => MAX_OPINION - texto.value.length)

function cargarFoto(e) {
  const archivo = e.target.files?.[0]
  if (!archivo) return
  const img = new Image()
  img.onload = () => {
    const max = 900, k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    fotoData.value = c.toDataURL('image/jpeg', 0.72)
    URL.revokeObjectURL(img.src)
  }
  img.src = URL.createObjectURL(archivo)
}

// Al publicar mostramos el popup para compartir; al cerrarlo, vamos al negocio
const publicado = ref(null)
function publicar() {
  const r = agregarResena(negocio.value.id, {
    estrellas: estrellas.value,
    texto: texto.value.trim().slice(0, MAX_OPINION) || etiquetas.value[estrellas.value],
    aspectos: null, foto: fotoData.value, enPerfil: enPerfil.value
  })
  if (r) { avisar('¡Gracias! Tu opinión ayuda a otros'); publicado.value = { r, n: negocio.value } }
}
function terminar() {
  const id = publicado.value.n.id
  publicado.value = null
  cerrarCalificar()
  router.push(`/negocio/${id}`)
}
function atras() { paso.value === 3 ? (paso.value = 2) : idInicial ? cerrarCalificar() : (paso.value = 1) }
</script>

<template>
  <div class="velo" @click.self="cerrarCalificar">
    <div v-if="!publicado" class="hoja cal" role="dialog" aria-modal="true" aria-labelledby="calTitulo">
      <!-- PASO 1: buscar o crear -->
      <template v-if="paso === 1">
        <div class="cal__cab">
          <div>
            <h2 id="calTitulo">¿Qué quieres calificar?</h2>
            <p>Tu opinión ayuda a otros</p>
          </div>
          <button class="cal__x" aria-label="Cerrar" @click="cerrarCalificar"><Icono nombre="cerrar" :tam="16" /></button>
        </div>
        <input ref="campoQ" v-model="q" class="input cal__input" placeholder="Busca o escribe algo…" aria-label="Qué quieres calificar" @keydown.enter="encontrados[0] ? elegir(encontrados[0]) : consulta.length >= 2 && crear()" />

        <div v-if="consulta.length >= 2" class="cal__res aparecer">
          <button v-if="!existeIgual" class="crear" @click="crear">
            <Icono nombre="mas" :tam="17" /> <span>Crear “<b>{{ consulta }}</b>”</span> <Icono nombre="der" :tam="17" class="crear__ir" />
          </button>
          <button v-for="n in encontrados" :key="n.id" class="item" @click="elegir(n)">
            <span class="item__t">
              <strong>{{ n.nombre }}</strong>
              <small>{{ tipo(n) }}</small>
              <small class="item__m"><Icono :nombre="n.tipo === 'lugar' ? 'ubicacion' : 'chat'" :tam="13" /> {{ meta(n) }}</small>
            </span>
            <span class="item__n">{{ resumen(n).total.toLocaleString('es-PE') }} {{ resumen(n).total === 1 ? 'persona' : 'personas' }} <Icono nombre="der" :tam="14" /></span>
          </button>
        </div>
      </template>

      <!-- PASO 2: estrellas -->
      <template v-else-if="paso === 2 && negocio">
        <div class="cal__cab">
          <button class="cal__atras" aria-label="Atrás" @click="atras"><Icono nombre="izq" :tam="18" /></button>
          <p class="cal__sobre">{{ negocio.nombre }}</p>
          <button class="cal__x" aria-label="Cerrar" @click="cerrarCalificar"><Icono nombre="cerrar" :tam="16" /></button>
        </div>
        <div class="centro aparecer">
          <h2 id="calTitulo">{{ negocio.tipo === 'lugar' ? '¿Cómo te fue?' : '¿Qué te parece?' }}</h2>
          <div class="estrellas-xl" @mouseleave="hover = 0">
            <button v-for="i in 5" :key="i" :aria-label="`${i} estrellas`" :class="{ on: i <= (hover || estrellas) }" @mouseenter="hover = i" @click="ponerEstrellas(i)">
              <svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
            </button>
          </div>
          <p class="etq">{{ etiquetas[hover || estrellas] || 'Toca una estrella' }}</p>
        </div>
      </template>

      <!-- PASO 3: comentario -->
      <template v-else-if="paso === 3 && negocio">
        <div class="cal__cab">
          <button class="cal__atras" aria-label="Atrás" @click="atras"><Icono nombre="izq" :tam="18" /></button>
          <p class="cal__sobre">{{ negocio.nombre }} · {{ estrellas }} <span class="est">★</span></p>
          <button class="cal__x" aria-label="Cerrar" @click="cerrarCalificar"><Icono nombre="cerrar" :tam="16" /></button>
        </div>
        <div class="paso3 aparecer">
          <!-- Categoría con su ícono: la sugiere la app y se puede cambiar (si el lugar lo creaste tú) -->
          <div class="cat-fila">
            <span class="cat-ic" :style="{ background: catSel.color + '18', color: catSel.color }"><Icono :nombre="catSel.icono" :tam="22" /></span>
            <div class="cat-txt"><small>Categoría</small><strong>{{ catSel.nombre }}</strong></div>
            <button v-if="negocio.creadoPorMi" class="cat-cambiar" @click="mostrarCats = !mostrarCats">{{ mostrarCats ? 'Listo' : 'Cambiar' }}</button>
          </div>
          <div v-if="mostrarCats" class="cat-lista">
            <button v-for="c in CATEGORIAS" :key="c.id" class="chip" :class="{ activo: c.id === negocio.categoria }" @click="cambiarCategoria(c)"><Icono :nombre="c.icono" :tam="14" /> {{ c.nombre }}</button>
          </div>
          <h2 id="calTitulo">Cuéntanos por qué <small>(opcional)</small></h2>
          <div class="campo">
            <textarea ref="campoTexto" v-model="texto" class="input" :maxlength="MAX_OPINION" rows="4" :placeholder="negocio.tipo === 'lugar' ? '¿Qué te gustó? ¿Qué mejorarías?' : 'Cuéntalo como quieras.'"></textarea>
            <small class="cont" :class="{ poco: restantes < 100 }">{{ restantes < 100 ? `Te quedan ${restantes} caracteres` : `${texto.length}/${MAX_OPINION}` }}</small>
          </div>
          <div class="fila">
            <label class="foto">
              <input type="file" accept="image/*" class="sr" @change="cargarFoto" />
              <img v-if="fotoData" :src="fotoData" alt="Vista previa de la foto" />
              <template v-else><Icono nombre="camara" :tam="18" /> Foto</template>
            </label>
            <p class="nota-pub">Después puedes ocultarla o cerrar comentarios desde los tres puntos de tu opinión.</p>
          </div>
          <button class="btn btn-primario btn-lg btn-bloque" @click="publicar">Publicar opinión</button>
        </div>
      </template>
    </div>
    <!-- Tras publicar: popup para compartir la opinión -->
    <TarjetaCompartir v-if="publicado" :opinion="publicado.r" :negocio="publicado.n" @cerrar="terminar" />
  </div>
</template>

<style scoped>
.cal { position: relative; max-width: 460px; max-height: min(90dvh, 680px); overflow-y: auto; padding: 22px; display: grid; gap: 14px; align-content: start; }
.cal__cab { display: flex; align-items: flex-start; gap: 10px; }
.cal__cab > div { flex: 1; }
.cal__cab h2 { font-size: 22px; font-weight: 700; }
.cal__cab p { font-size: 13.5px; color: var(--suave); margin-top: 2px; }
.cal__x, .cal__atras { flex: none; width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.cal__x { margin-left: auto; }
.cal__x:hover, .cal__atras:hover { background: var(--linea); }
.cal__sobre { flex: 1; align-self: center; font-weight: 600; font-size: 14.5px !important; color: var(--tinta) !important; margin: 0 !important; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }
.est { color: var(--estrella); }
.cal__input { height: 50px; font-size: 16px; border-radius: 12px; }
.cal__res { display: grid; gap: 8px; }
.crear { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 14px; border-radius: 12px; border: 1px solid var(--primario-100); background: var(--primario-50); color: var(--primario-700); font-weight: 600; font-size: 15px; cursor: pointer; text-align: left; }
.crear span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.crear:hover { border-color: var(--primario-200); }
.item { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--linea); background: #fff; text-align: left; cursor: pointer; }
.item:hover { border-color: var(--primario-200); }
.item__t { flex: 1; min-width: 0; display: grid; gap: 1px; }
.item__t strong { font-size: 15px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item__t small { font-size: 12.5px; color: var(--suave); }
.item__m { display: inline-flex; align-items: center; gap: 4px; }
.item__n { flex: none; display: inline-flex; align-items: center; gap: 3px; font-size: 12.5px; font-weight: 600; color: var(--primario); }
.centro { display: grid; justify-items: center; gap: 14px; text-align: center; padding: 8px 0 12px; }
.centro h2 { font-size: 24px; font-weight: 700; }
.estrellas-xl { display: flex; gap: 4px; }
.estrellas-xl button { width: 54px; height: 54px; border: 0; background: none; padding: 2px; cursor: pointer; transition: transform .15s ease; }
.estrellas-xl button:hover { transform: scale(1.1); }
.estrellas-xl svg { width: 100%; height: 100%; fill: #e4e4ee; transition: fill .15s ease; }
.estrellas-xl .on svg { fill: var(--estrella); }
.etq { font-size: 17px; font-weight: 600; color: var(--tinta); min-height: 24px; }
.paso3 { display: grid; gap: 12px; }
.paso3 h2 { font-size: 20px; font-weight: 700; }
.paso3 h2 small { font-size: 14px; color: var(--suave); font-weight: 500; }
.paso3 textarea { min-height: 110px; }
.cont { justify-self: end; color: var(--suave); font-size: 12.5px; }
.cont.poco { color: var(--error); }
.fila { display: flex; align-items: center; gap: 12px; }
.fila > :last-child { flex: 1; }
.cat-fila { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid var(--linea); border-radius: 14px; }
.cat-ic { width: 44px; height: 44px; flex: none; border-radius: 12px; display: grid; place-items: center; }
.cat-txt { flex: 1; min-width: 0; display: grid; }
.cat-txt small { color: var(--suave); font-size: 12.5px; }
.cat-txt strong { color: var(--tinta); font-size: 15px; }
.cat-cambiar { border: 0; background: none; color: var(--primario); font-weight: 700; font-size: 14px; cursor: pointer; padding: 6px; }
.cat-lista { display: flex; flex-wrap: wrap; gap: 6px; max-height: 150px; overflow-y: auto; }
.nota-pub { color: var(--suave); font-size: 13px; line-height: 1.4; }
.foto { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; width: 92px; height: 44px; border: 1.5px dashed var(--linea); border-radius: 10px; cursor: pointer; color: var(--suave); font-weight: 600; font-size: 14px; overflow: hidden; }
.foto img { width: 100%; height: 100%; object-fit: cover; }
/* En celular también es un popup centrado (no una hoja desde abajo) */
@media (max-width: 640px) {
  .velo { place-items: center; padding: 16px; grid-template-columns: minmax(0, 1fr); }
  .cal { width: 100%; max-width: 420px; border-radius: 18px; max-height: min(88dvh, 680px); padding: 20px 20px 22px; }
  .cal::before { content: none; display: none; }
  .velo-enter-from .cal, .velo-leave-to .cal { transform: scale(.95); opacity: 0; }
  .cal { max-height: 88dvh; padding: 20px; }
  .estrellas-xl button { width: 50px; height: 50px; }
}
</style>
