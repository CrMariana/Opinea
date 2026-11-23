<script setup>
// Calificar en una sola pantalla: lugar o tema, categoría, ciudad, estrellas, opinión (opcional), foto y publicar.
// Si el lugar no existe, se escribe y se crea por defecto (la categoría y la ciudad se deducen de lo que escribes).
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import TarjetaPublicada from './TarjetaPublicada.vue'
import { estado, negocioPorId, agregarResena, crearNegocio, avisar, ciudadActual, modalCalificar, cerrarCalificar, resumen, MAX_OPINION } from '../store.js'
import { categoriaPorId, CATEGORIAS, CIUDADES } from '../data/categorias.js'
import { normalizar, analizar } from '../lib/buscar.js'

const router = useRouter()
const alTeclear = e => { if (e.key === 'Escape') cerrarCalificar() }
const campoQ = ref(null)
onMounted(() => {
  window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden'
  // El teclado aparece de frente, sin tener que tocar el campo otra vez
  if (!negocio.value) nextTick(() => campoQ.value?.focus())
})
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })

// Lugar o tema
const negocio = ref(modalCalificar.id ? negocioPorId(modalCalificar.id) || null : null)
const q = ref(modalCalificar.nuevo)
const consulta = computed(() => q.value.trim())
const encontrados = computed(() => {
  const t = normalizar(consulta.value)
  if (t.length < 2) return []
  return estado.negocios.filter(n => normalizar(`${n.nombre} ${n.ciudad}`).includes(t))
    .sort((a, b) => resumen(b).total - resumen(a).total).slice(0, 5)
})
const existeIgual = computed(() => encontrados.value.some(n => normalizar(n.nombre) === normalizar(consulta.value)))
const meta = n => n.tipo === 'lugar' ? `${n.distrito ? n.distrito + ', ' : ''}${n.ciudad}` : 'Tema'
const tipo = n => categoriaPorId[n.categoria].nombre

function elegir(n) { negocio.value = n; q.value = '' }
function crear() {
  const a = analizar(consulta.value)
  const cat = a.categoria || categoriaPorId.vida
  negocio.value = crearNegocio({
    nombre: consulta.value, categoria: cat.id, sub: a.sub?.id || cat.subcategorias[0].id,
    ciudad: a.ciudad || ciudadActual.value || 'Lima', distrito: ''
  })
  // Lo nuevo siempre empieza con «Buscar categoría» (sin sugerencia) hasta que la persona elija una
  negocio.value.categoriaElegida = false
  recienCreado.value = negocio.value.id
  q.value = ''
}
function cambiarLugar() {
  negocio.value = null
  nextTick(() => campoQ.value?.focus())
}
const esLugar = computed(() => negocio.value?.tipo === 'lugar')
const catSel = computed(() => categoriaPorId[negocio.value?.categoria] || categoriaPorId.vida)
// Solo se pueden cambiar categoría y ciudad de los lugares que creaste tú
// Categoría, ubicación y «sin local» solo se eligen al crear algo nuevo en este popup.
// Al volver a opinar (o en lugares que ya existen) no se pueden cambiar: esos campos no se muestran.
const recienCreado = ref(null)
const puedeEditar = computed(() => !!negocio.value && negocio.value.id === recienCreado.value)
// Personas (figura pública, autor, influencer…) no tienen ubicación ni local
const esPersona = computed(() => negocio.value?.categoria === 'personas' && negocio.value?.categoriaElegida !== false)
// Listas desplegables propias (5 opciones visibles, el resto se desplaza)
const abierto = ref(null)
const filtro = ref('')
// Opciones concretas (Cevicherías, Talleres mecánicos, Postas…): se busca por su nombre, su categoría y palabras clave
const OPCIONES = CATEGORIAS.flatMap(c => c.subcategorias.map(s => ({
  key: c.id + '/' + s.id, catId: c.id, subId: s.id, nombre: s.nombre, grupo: c.nombre,
  buscar: normalizar([s.nombre, c.nombre, ...(s.palabras || [])].join(' '))
})))
const categoriasFiltradas = computed(() => {
  const t = normalizar(filtro.value.trim())
  if (!t) return OPCIONES
  // Primero las opciones cuyo nombre empieza con lo escrito (p. ej. «Educación» al buscar «educacion»)
  const rango = o => normalizar(o.nombre).startsWith(t) ? 0 : normalizar(o.nombre).includes(t) ? 1 : 2
  return OPCIONES.filter(o => o.buscar.includes(t)).sort((a, b) => rango(a) - rango(b))
})
const subSel = computed(() => catSel.value.subcategorias.find(s => s.id === negocio.value?.sub))
const ciudadesFiltradas = computed(() => CIUDADES.filter(c => normalizar(c).includes(normalizar(filtro.value))))
function abrir(cual) { filtro.value = ''; abierto.value = abierto.value === cual ? null : cual }
function elegirCategoria(op) { cambiarCategoria(op.catId); negocio.value.sub = op.subId; abierto.value = null }
function elegirCiudad(c) { negocio.value.ciudad = c; abierto.value = null }
function toggleOnline() { negocio.value.online = !negocio.value.online; abierto.value = null }
function cambiarCategoria(id) {
  const c = categoriaPorId[id]
  negocio.value.categoria = c.id
  negocio.value.categoriaElegida = true
  negocio.value.tipo = c.tipo
  negocio.value.sub = c.subcategorias[0].id
}

// Estrellas
const estrellas = ref(0)
const hover = ref(0)
const etiquetas = computed(() => esLugar.value
  ? ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', '¡Excelente!']
  : ['', 'Lo odio', 'No me gusta', 'Normal', 'Me gusta', '¡Me encanta!'])

// Opinión y foto
const texto = ref('')
const fotoData = ref('')
const enPerfil = ref(estado.mostrarEnPerfilPorDefecto)
const restantes = computed(() => MAX_OPINION - texto.value.length)
const puedePublicar = computed(() => !!negocio.value && estrellas.value > 0 && negocio.value.categoriaElegida !== false)

// Menciones con @ (como en Facebook): desde 3 caracteres sugiere páginas de Opinea
const campoTxt = ref(null)
const menciones = ref([])
const mencion = ref(null) // { inicio, fin, q }
const mencionIdx = ref(0)
function detectarMencion() {
  const el = campoTxt.value
  if (!el) return
  const fin = el.selectionStart
  const antes = texto.value.slice(0, fin)
  const m = antes.match(/(^|\s)@([^\s@][^@\n]{0,39})$/)
  if (!m || m[2].trim().length < 3) { mencion.value = null; return }
  mencion.value = { inicio: fin - m[2].length - 1, fin, q: m[2] }
  mencionIdx.value = 0
}
const sugerencias = computed(() => {
  if (!mencion.value) return []
  const t = normalizar(mencion.value.q.trim())
  return estado.negocios
    .filter(n => n.id !== negocio.value?.id && normalizar(n.nombre).includes(t))
    .sort((a, b) => (normalizar(b.nombre).startsWith(t) - normalizar(a.nombre).startsWith(t)) || resumen(b).total - resumen(a).total)
    .slice(0, 5)
})
const subNombre = n => categoriaPorId[n.categoria]?.subcategorias.find(s => s.id === n.sub)?.nombre || tipo(n)
const opinionesTxt = n => { const t = resumen(n).total; return `${t.toLocaleString('es-PE')} ${t === 1 ? 'opinión' : 'opiniones'}` }
function mencionar(n) {
  const { inicio, fin } = mencion.value
  const ins = '@' + n.nombre + ' '
  texto.value = (texto.value.slice(0, inicio) + ins + texto.value.slice(fin)).slice(0, MAX_OPINION)
  if (!menciones.value.some(x => x.id === n.id)) menciones.value.push({ id: n.id, nombre: n.nombre })
  mencion.value = null
  const pos = inicio + ins.length
  nextTick(() => { campoTxt.value?.focus(); campoTxt.value?.setSelectionRange(pos, pos) })
}
function teclaMencion(e) {
  if (!mencion.value || !sugerencias.value.length) return
  const total = sugerencias.value.length
  if (e.key === 'ArrowDown') { e.preventDefault(); mencionIdx.value = (mencionIdx.value + 1) % total }
  else if (e.key === 'ArrowUp') { e.preventDefault(); mencionIdx.value = (mencionIdx.value - 1 + total) % total }
  else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); mencionar(sugerencias.value[mencionIdx.value]) }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); mencion.value = null }
}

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

// Al publicar mostramos el popup para compartir; al cerrarlo, vamos al lugar
const publicado = ref(null)
function publicar() {
  if (!puedePublicar.value) return
  const r = agregarResena(negocio.value.id, {
    estrellas: estrellas.value,
    texto: texto.value.trim().slice(0, MAX_OPINION),
    aspectos: null, foto: fotoData.value, enPerfil: enPerfil.value,
    menciones: menciones.value.filter(m => texto.value.includes('@' + m.nombre))
  })
  if (r) { avisar('¡Gracias! Tu opinión ayuda a otros'); publicado.value = { r, n: negocio.value } }
}
function terminar() {
  const id = publicado.value.n.id
  publicado.value = null
  cerrarCalificar()
  router.push(`/negocio/${id}`)
}
</script>

<template>
  <div class="velo" @click.self="cerrarCalificar">
    <div v-if="!publicado" class="hoja cal" role="dialog" aria-modal="true" aria-labelledby="calTitulo">
      <div class="cal__cab">
        <h2 id="calTitulo">Tu opinión</h2>
        <button class="cal__x" aria-label="Cerrar" @click="cerrarCalificar"><Icono nombre="cerrar" :tam="16" /></button>
      </div>

      <!-- Lugar o tema: se busca, o se escribe para crearlo -->
      <div class="campo">
        <template v-if="!negocio">
          <input ref="campoQ" v-model="q" class="input" placeholder="Tu opinión ayuda a otros" aria-label="Lugar o tema" @keydown.enter="encontrados[0] ? elegir(encontrados[0]) : consulta.length >= 2 && crear()" />
          <div v-if="consulta.length >= 2" class="cal__res">
            <button v-if="!existeIgual" class="crear" @click="crear">
              <Icono nombre="mas" :tam="17" /> <span>Crear “<b>{{ consulta }}</b>”</span>
            </button>
            <button v-for="n in encontrados" :key="n.id" class="item" @mousedown.prevent @click="elegir(n)">
              <span class="item__t">
                <strong>{{ n.nombre }}</strong>
                <small>{{ tipo(n) }} · {{ meta(n) }}</small>
              </span>
              <span class="item__n">{{ resumen(n).total.toLocaleString('es-PE') }} <Icono nombre="der" :tam="14" /></span>
            </button>
          </div>
        </template>
        <div v-else class="elegido">
          <span class="elegido__n">{{ negocio.nombre }}</span>
          <button class="cambiar" @click="cambiarLugar">Cambiar</button>
        </div>
      </div>

      <!-- Categoría y ciudad (aparecen al elegir el lugar) -->
      <!-- Fila: categoría (izquierda) y ubicación online (derecha). Con online activo, la categoría se bloquea -->
      <div v-if="negocio && puedeEditar" class="fila-cat">
        <div class="sel fila-cat__cat">
          <button class="sel__btn" :disabled="!puedeEditar" @click="abrir('cat')">
            <Icono :nombre="negocio.categoriaElegida === false ? 'buscar' : catSel.icono" :tam="16" /> <span>{{ negocio.categoriaElegida === false ? 'Buscar categoría' : (subSel?.nombre || catSel.nombre) }}</span>
            <svg v-if="puedeEditar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <ul v-if="abierto === 'cat'" class="sel__lista">
            <li class="sel__filtro"><input v-model="filtro" placeholder="Buscar categoría" aria-label="Buscar categoría" /></li>
            <li v-for="op in categoriasFiltradas" :key="op.key"><button :class="{ on: negocio.categoriaElegida !== false && op.catId === negocio.categoria && op.subId === negocio.sub }" @click="elegirCategoria(op)">{{ op.nombre }}</button></li>
              <li v-if="!categoriasFiltradas.length" class="sel__vacio">Sin resultados</li>
          </ul>
        </div>
      </div>
      <!-- Ubicación: solo al crear algo nuevo con local físico -->
      <div v-if="negocio && puedeEditar && !negocio.online && !esPersona" class="campo campo--ancho">
        <span class="etiq">Ubicación</span>
        <div class="sel">
          <button class="sel__btn" :disabled="!puedeEditar" @click="abrir('ciudad')">
            <span>{{ negocio.ciudad }}</span>
            <svg v-if="puedeEditar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <ul v-if="abierto === 'ciudad'" class="sel__lista">
            <li class="sel__filtro"><input v-model="filtro" placeholder="Buscar ubicación…" aria-label="Buscar ubicación" /></li>
            <li v-for="c in ciudadesFiltradas" :key="c"><button :class="{ on: c === negocio.ciudad }" @click="elegirCiudad(c)">{{ c }}</button></li>
          </ul>
        </div>
      </div>
      <!-- Casilla simple (no obligatoria), debajo de Ciudad: solo al crear algo nuevo -->
      <label v-if="negocio && puedeEditar && !esPersona" class="sin-local">
        <input type="checkbox" :checked="!!negocio.online" @change="toggleOnline" />
        <span>No tiene local físico</span>
      </label>

      <!-- Calificación: bloque central, protagonista -->
      <div v-if="negocio" class="campo estrellas-bloque">
        <div class="estrellas-xl" @mouseleave="hover = 0">
          <button v-for="i in 5" :key="i" :aria-label="`${i} estrellas`" :class="{ on: i <= (hover || estrellas) }" @mouseenter="hover = i" @click="estrellas = i">
            <svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
          </button>
        </div>
      </div>

      <!-- Opinión (opcional) y foto -->
      <div v-if="negocio" class="campo campo--txt">
        <span class="etiq">Opinión <small>(opcional)</small></span>
        <div class="txt-wrap">
        <textarea ref="campoTxt" v-model="texto" class="input" :maxlength="MAX_OPINION" rows="4" placeholder="¿Cómo fue tu experiencia? Usa @ para etiquetar"
          @input="detectarMencion" @click="detectarMencion" @keyup.left="detectarMencion" @keyup.right="detectarMencion" @keydown="teclaMencion" @blur="mencion = null"></textarea>
        <ul v-if="mencion && sugerencias.length" class="menc" aria-label="Etiquetar página">
          <li v-for="(n, i) in sugerencias" :key="n.id">
            <button type="button" class="menc__item" :class="{ on: i === mencionIdx }" @mousedown.prevent @mouseenter="mencionIdx = i" @click="mencionar(n)">
              <span class="menc__ic"><Icono :nombre="categoriaPorId[n.categoria]?.icono || 'cuadricula'" :tam="18" /></span>
              <span class="menc__t"><strong>{{ n.nombre }}</strong><small>{{ subNombre(n) }} · {{ opinionesTxt(n) }}</small></span>
            </button>
          </li>
        </ul>
        </div>
        <small class="cont" :class="{ poco: restantes < 100 }">{{ restantes < 100 ? `Te quedan ${restantes} caracteres` : `${texto.length}/${MAX_OPINION}` }}</small>
      </div>

      <div v-if="negocio" class="fila">
        <label class="foto">
          <input type="file" accept="image/*" class="sr" @change="cargarFoto" />
          <img v-if="fotoData" :src="fotoData" alt="Vista previa de la foto" />
          <template v-else><Icono nombre="camara" :tam="18" /> Foto</template>
        </label>
        <p class="nota-pub">Después puedes ocultarla o cerrar comentarios desde los tres puntos de tu opinión.</p>
      </div>

      <button v-if="negocio" class="btn btn-primario btn-lg btn-bloque" :disabled="!puedePublicar" @click="publicar">Publicar opinión</button>
    </div>
    <!-- Tras publicar: popup para compartir la opinión -->
    <TarjetaPublicada v-if="publicado" :opinion="publicado.r" :negocio="publicado.n" @cerrar="terminar" />
  </div>
</template>

<style scoped>
.cal { position: relative; max-width: 460px; max-height: min(90dvh, 680px); overflow-y: auto; padding: 22px; display: grid; gap: 14px; align-content: start; }
.cal__cab { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.cal__cab h2 { font-size: 22px; font-weight: 800; }
.cal__x { flex: none; width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.cal__x:hover { background: var(--linea); }
.campo { display: grid; gap: 6px; }
/* Sugerencias de @menciones: lista flotante bajo el campo de opinión */
.txt-wrap { position: relative; }
.txt-wrap textarea { width: 100%; }
.menc { position: absolute; z-index: 5; left: 0; right: 0; top: calc(100% + 4px); margin: 0; padding: 6px; list-style: none; background: #fff; border: 1px solid var(--linea); border-radius: 14px; box-shadow: var(--sombra-lg); display: grid; gap: 2px; }
.menc__item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px; border: 0; border-radius: 10px; background: none; text-align: left; cursor: pointer; font: inherit; }
.menc__item.on { background: var(--primario-50); box-shadow: inset 0 0 0 1.5px var(--primario-200); }
.menc__ic { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.menc__t { min-width: 0; display: grid; }
.menc__t strong { color: var(--tinta); font-size: 14.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.menc__t small { color: var(--suave); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.etiq { font-size: 14px; font-weight: 700; color: var(--tinta); }
.etiq small { font-weight: 500; color: var(--suave); }
.dos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.dos--solo { grid-template-columns: 1fr; }
.fila-cat { display: grid; grid-template-columns: 1fr; }
.sin-local { display: flex; align-items: center; gap: 8px; margin-top: -4px; font-size: 14px; color: var(--texto); cursor: pointer; user-select: none; }
.sin-local input { width: 18px; height: 18px; margin: 0; accent-color: var(--primario); cursor: pointer; }
.fila-cat__cat { min-width: 0; }
.fila-cat .sel__btn { height: 100%; min-height: 46px; }
.online-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 46px; padding: 0 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; color: var(--tinta); font-weight: 600; font-size: 14px; white-space: nowrap; cursor: pointer; }
.online-btn.on { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.online-btn:disabled { opacity: .6; cursor: default; }
.sel--off { opacity: .55; pointer-events: none; }
.online-corto { display: none; }
@media (max-width: 420px) { .online-largo { display: none; } .online-corto { display: inline; } }
.campo--ancho { grid-column: 1 / -1; }
.online-btn.on { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.estrellas-bloque { justify-items: center; text-align: center; padding: 14px 12px; border-radius: 16px; background: var(--fondo); border: 1px solid var(--linea-suave); }
.estrellas-bloque .estrellas-xl { justify-content: center; }
/* Selector propio: 5 opciones visibles (44 px cada una) y el resto se desplaza */
.sel { position: relative; }
.sel__btn { width: 100%; display: flex; align-items: center; gap: 8px; height: 46px; padding: 0 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; color: var(--tinta); font-weight: 600; font-size: 15px; cursor: pointer; text-align: left; }
.sel__btn span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sel__btn svg { flex: none; color: var(--suave); }
.sel__btn:disabled { background: var(--fondo); cursor: default; }
.sel__btn:disabled svg { display: none; }
.sel__lista { position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 5; margin: 0; padding: 6px; list-style: none; max-height: 220px; overflow-y: auto; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.sel__lista button { width: 100%; min-height: 44px; padding: 7px 12px; border: 0; border-radius: 8px; background: none; color: var(--tinta); font-size: 15px; text-align: left; cursor: pointer; }
.sel__lista button:hover { background: var(--primario-50); }
.sel__filtro { position: sticky; top: 0; background: #fff; padding-bottom: 6px; list-style: none; }
.sel__filtro input { width: 100%; height: 40px; padding: 0 12px; border: 1px solid var(--linea); border-radius: 10px; font: inherit; font-size: 14.5px; color: var(--tinta); }
.sel__grupo { display: block; color: var(--suave); font-size: 12px; font-weight: 500; line-height: 1.2; }
.sel__vacio { padding: 10px 12px; color: var(--suave); font-size: 14px; list-style: none; }
.sel__lista button.on { background: var(--primario-50); color: var(--primario-700); font-weight: 700; }
/* Resultados: altura fija con desplazamiento, para que se vean arriba del teclado en celular */
.cal__res { display: grid; gap: 8px; max-height: 190px; overflow-y: auto; padding: 2px; }
.crear { display: flex; align-items: center; gap: 8px; min-height: 46px; padding: 0 14px; border-radius: 12px; border: 1px solid var(--primario-100); background: var(--primario-50); color: var(--primario-700); font-weight: 600; font-size: 15px; cursor: pointer; text-align: left; }
.crear span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 12px; border: 1px solid var(--linea); background: #fff; text-align: left; cursor: pointer; }
.item:hover { border-color: var(--primario-200); }
.item__t { flex: 1; min-width: 0; display: grid; gap: 1px; }
.item__t strong { font-size: 15px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item__t small { font-size: 12.5px; color: var(--suave); }
.item__n { flex: none; display: inline-flex; align-items: center; gap: 3px; font-size: 12.5px; font-weight: 600; color: var(--primario); }
.elegido { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-radius: 12px; background: var(--primario-50); }
.elegido__n { font-weight: 700; color: var(--primario-700); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cambiar { border: 0; background: none; color: var(--primario); font-weight: 700; font-size: 14px; cursor: pointer; padding: 4px; flex: none; }
.estrellas-xl { display: flex; gap: 4px; }
.estrellas-xl button { width: 50px; height: 50px; border: 0; background: none; padding: 2px; cursor: pointer; transition: transform .15s ease; }
.estrellas-xl button:hover { transform: scale(1.1); }
.estrellas-xl svg { width: 100%; height: 100%; fill: #e4e4ee; transition: fill .15s ease; }
.estrellas-xl .on svg { fill: var(--estrella); }
.etq-nota { font-size: 15px; font-weight: 600; color: var(--tinta); min-height: 22px; }
.cont { justify-self: end; color: var(--suave); font-size: 12.5px; }
.cont.poco { color: var(--error); }
.fila { display: flex; align-items: center; gap: 12px; }
.nota-pub { color: var(--suave); font-size: 13px; line-height: 1.4; }
.foto { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; width: 92px; height: 44px; border: 1.5px dashed var(--linea); border-radius: 10px; cursor: pointer; color: var(--suave); font-weight: 600; font-size: 14px; overflow: hidden; }
.foto img { width: 100%; height: 100%; object-fit: cover; }
.sr { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
/* Celular: popup centrado, arriba para que el teclado no lo tape */
@media (max-width: 640px) {
  .velo { place-items: center; padding: 12px; grid-template-columns: minmax(0, 1fr); }
  .cal { width: 100%; max-width: 420px; border-radius: 18px; max-height: min(88dvh, 680px); padding: 18px; gap: 12px; }
  .dos { grid-template-columns: 1fr 1fr; gap: 10px; }
  .dos .campo { min-width: 0; }
  .sel__btn { font-size: 14px; padding: 0 10px; }
  .sel__btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cal::before { content: none; display: none; }
  .velo-enter-from .cal, .velo-leave-to .cal { transform: scale(.95); opacity: 0; }
  .estrellas-xl button { width: 46px; height: 46px; }
}
</style>
