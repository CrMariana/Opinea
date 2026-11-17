<script setup>
// Calificar en 3 pasos simples: ¿Dónde fuiste? → ¿Cómo te fue? → Cuéntanos (opcional)
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import Interruptor from './Interruptor.vue'
import { estado, negocioPorId, agregarResena, crearNegocio, avisar, ciudadActual, modalCalificar, cerrarCalificar } from '../store.js'
import { TEMAS, LUGARES, CIUDADES, categoriaPorId } from '../data/categorias.js'
import { normalizar } from '../lib/buscar.js'

const router = useRouter()
// Esc cierra y el fondo no se desplaza mientras el popup está abierto
const alTeclear = e => { if (e.key === 'Escape') cerrarCalificar() }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
const idInicial = modalCalificar.id
const negocio = ref(idInicial ? negocioPorId(idInicial) || null : null)
const paso = ref(negocio.value ? 2 : 1)

// Paso 1: buscar o crear el tema / lugar
const q = ref(modalCalificar.nuevo)
const encontrados = computed(() => {
  const t = normalizar(q.value)
  if (t.length < 2) return []
  return estado.negocios.filter(n => normalizar(`${n.nombre} ${n.ciudad}`).includes(t)).slice(0, 6)
})
const creando = ref(false)
const nuevo = ref({ nombre: '', categoria: 'vida', sub: '', ciudad: ciudadActual.value || 'Lima', distrito: '' })
watch(() => nuevo.value.categoria, c => (nuevo.value.sub = categoriaPorId[c].subcategorias[0].id), { immediate: true })
function elegir(n) { negocio.value = n; paso.value = 2 }
function crear() {
  if (nuevo.value.nombre.trim().length < 3) return avisar('Escribe de qué quieres opinar')
  negocio.value = crearNegocio(nuevo.value)
  paso.value = 2
}
function empezarCrear() { creando.value = true; nuevo.value.nombre = q.value }

// Paso 2: estrellas
const estrellas = ref(0)
const hover = ref(0)
const nuevoEsLugar = computed(() => categoriaPorId[nuevo.value.categoria].tipo === 'lugar')
// Las palabras de las estrellas cambian si es un tema ("Lo odio") o un lugar ("Muy malo")
const etiquetas = computed(() => negocio.value?.tipo === 'lugar'
  ? ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', '¡Excelente!']
  : ['', 'Lo odio', 'No me gusta', 'Normal', 'Me gusta', '¡Me encanta!'])
function ponerEstrellas(n) { estrellas.value = n; setTimeout(() => (paso.value = 3), 350) }

// Paso 3: comentario, aspectos y foto (todo opcional)
const texto = ref('')
const aspectos = ref({})
const fotoData = ref('')
const enPerfil = ref(estado.mostrarEnPerfilPorDefecto)
const aspectosLista = computed(() => negocio.value ? categoriaPorId[negocio.value.categoria].aspectos : [])

function cargarFoto(e) {
  const archivo = e.target.files?.[0]
  if (!archivo) return
  const img = new Image()
  img.onload = () => {
    // Reducimos la foto para no llenar el almacenamiento
    const max = 900, k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    fotoData.value = c.toDataURL('image/jpeg', 0.72)
    URL.revokeObjectURL(img.src)
  }
  img.src = URL.createObjectURL(archivo)
}

function publicar() {
  const r = agregarResena(negocio.value.id, {
    estrellas: estrellas.value,
    texto: texto.value.trim() || etiquetas.value[estrellas.value],
    aspectos: Object.keys(aspectos.value).length ? { ...aspectos.value } : null,
    foto: fotoData.value,
    enPerfil: enPerfil.value
  })
  if (r) { avisar('¡Gracias! Tu opinión ya está publicada'); cerrarCalificar(); router.push(`/negocio/${negocio.value.id}`) }
}
</script>

<template>
  <div class="velo" @click.self="cerrarCalificar">
  <div class="hoja cal" role="dialog" aria-modal="true" aria-label="Opinar">
    <button class="cal__x icono-btn" aria-label="Cerrar" @click="cerrarCalificar"><Icono nombre="cerrar" :tam="18" /></button>
    <!-- Progreso -->
    <ol class="prog" aria-label="Pasos">
      <li :class="{ hecho: paso > 1, actual: paso === 1 }"><span>1</span> Lugar</li>
      <li :class="{ hecho: paso > 2, actual: paso === 2 }"><span>2</span> Nota</li>
      <li :class="{ actual: paso === 3 }"><span>3</span> Opinión</li>
    </ol>

    <!-- PASO 1 -->
    <section v-if="paso === 1" class="caja aparecer">
      <h1>¿De qué quieres opinar?</h1>
      <template v-if="!creando">
        <div class="campo">
          <input v-model="q" class="input input--xl" placeholder="Ej. los lunes, el verano, un restaurante…" autofocus />
        </div>
        <div class="lista">
          <button v-for="n in encontrados" :key="n.id" class="item" @click="elegir(n)">
            <span class="item__ic"><Icono :nombre="categoriaPorId[n.categoria].icono" :tam="22" /></span>
            <span><strong>{{ n.nombre }}</strong><small>{{ categoriaPorId[n.categoria].nombre }}{{ n.ciudad ? ' · ' + n.ciudad : '' }}</small></span>
            <Icono nombre="der" />
          </button>
        </div>
        <button v-if="q.length >= 2" class="btn btn-claro btn-bloque" @click="empezarCrear"><Icono nombre="mas" :tam="18" /> No está, agregarlo</button>
      </template>

      <template v-else>
        <p class="ayuda">Agrégalo en 10 segundos.</p>
        <div class="campo"><label>Nombre</label><input v-model="nuevo.nombre" class="input input--xl" placeholder="Ej. Los domingos, Hotel Las Palmeras…" /></div>
        <div class="campo">
          <label>¿Qué es?</label>
          <div class="rubros">
            <button v-for="c in [...TEMAS, ...LUGARES]" :key="c.id" class="rub" :class="{ activo: nuevo.categoria === c.id }" @click="nuevo.categoria = c.id">
              <Icono :nombre="c.icono" :tam="20" /> {{ c.nombre }}
            </button>
          </div>
        </div>
        <div v-if="nuevoEsLugar" class="dos">
          <div class="campo"><label>Tipo</label>
            <select v-model="nuevo.sub" class="input"><option v-for="s in categoriaPorId[nuevo.categoria].subcategorias" :key="s.id" :value="s.id">{{ s.nombre }}</option></select>
          </div>
          <div class="campo"><label>Ciudad</label>
            <select v-model="nuevo.ciudad" class="input"><option v-for="c in CIUDADES" :key="c">{{ c }}</option></select>
          </div>
        </div>
        <div class="botones">
          <button class="btn btn-fantasma" @click="creando = false">Volver</button>
          <button class="btn btn-primario" @click="crear">Continuar</button>
        </div>
      </template>
    </section>

    <!-- PASO 2 -->
    <section v-else-if="paso === 2 && negocio" class="caja aparecer centro">
      <p class="lugar"><Icono :nombre="categoriaPorId[negocio.categoria].icono" :tam="16" /> {{ negocio.nombre }}</p>
      <h1>¿Cómo te fue?</h1>
      <div class="estrellas-xl" @mouseleave="hover = 0">
        <button v-for="i in 5" :key="i" :aria-label="`${i} estrellas`" :class="{ on: i <= (hover || estrellas) }" @mouseenter="hover = i" @click="ponerEstrellas(i)">
          <svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
        </button>
      </div>
      <p class="etq">{{ etiquetas[hover || estrellas] || 'Toca una estrella' }}</p>
      <button v-if="!idInicial" class="btn btn-fantasma" @click="paso = 1">Cambiar</button>
    </section>

    <!-- PASO 3 -->
    <section v-else-if="paso === 3 && negocio" class="caja aparecer">
      <p class="lugar"><Icono nombre="estrella" :tam="16" :relleno="true" style="color:var(--estrella)" /> {{ estrellas }} estrellas · {{ negocio.nombre }}</p>
      <h1>Cuéntanos más <small>(opcional)</small></h1>
      <div class="campo">
        <textarea v-model="texto" class="input" maxlength="600" :placeholder="negocio.tipo === 'lugar' ? '¿Qué te gustó? ¿Qué mejorarías?' : '¿Por qué? Cuéntalo como quieras.'"></textarea>
        <small class="cont">{{ texto.length }}/600</small>
      </div>

      <details v-if="aspectosLista.length" class="mas">
        <summary>Calificar por aspectos</summary>
        <div v-for="a in aspectosLista" :key="a" class="asp">
          <span>{{ a }}</span>
          <div class="asp__est">
            <button v-for="i in 5" :key="i" :class="{ on: i <= (aspectos[a] || 0) }" :aria-label="`${a}: ${i}`" @click="aspectos[a] = i">★</button>
          </div>
        </div>
      </details>

      <label class="foto">
        <input type="file" accept="image/*" class="sr" @change="cargarFoto" />
        <img v-if="fotoData" :src="fotoData" alt="Vista previa" />
        <span v-else><Icono nombre="camara" :tam="22" /> Agregar una foto</span>
      </label>

      <Interruptor v-model="enPerfil" etiqueta="Mostrar en mi perfil"
        :ayuda="enPerfil ? 'Otras personas verán esta opinión en tu perfil.' : 'Solo se verá en su página, no en tu perfil.'" />

      <div class="botones">
        <button class="btn btn-fantasma" @click="paso = 2">Atrás</button>
        <button class="btn btn-primario" @click="publicar">Publicar opinión</button>
      </div>
    </section>
  </div>
  </div>
</template>

<style scoped>
.cal { position: relative; max-width: 560px; max-height: min(90dvh, 760px); overflow-y: auto; padding: 22px 22px 24px; }
.cal__x { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; border: 0; background: var(--linea-suave); z-index: 2; }
.cal .prog { padding-right: 44px; }
/* Dentro del popup las cajas no llevan marco propio */
.cal .caja { border: 0; padding: 4px 0 0; border-radius: 0; }
.prog { list-style: none; display: flex; gap: 8px; padding: 0; margin: 0 0 20px; }
.prog li { flex: 1; display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; color: var(--suave); padding-bottom: 10px; border-bottom: 3px solid var(--linea); }
.prog span { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--linea); font-size: 13px; }
.prog .actual { color: var(--tinta); border-color: var(--primario); }
.prog .actual span, .prog .hecho span { background: var(--primario); color: #fff; }
.prog .hecho { border-color: var(--primario-100); }
.caja { background: #fff; border-radius: 12px; padding: 26px; border: 1px solid var(--linea); display: grid; gap: 16px; }
.caja h1 { font-size: clamp(24px, 4vw, 30px); font-weight: 800; }
.caja h1 small { font-size: 16px; color: var(--suave); font-weight: 600; }
.centro { text-align: center; justify-items: center; }
.input--xl { min-height: 56px; font-size: 18px; }
.ayuda { color: var(--suave); }
.lista { display: grid; gap: 8px; }
.item { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 12px; border: 1px solid var(--linea); background: #fff; text-align: left; cursor: pointer; }
.item:hover { border-color: var(--primario); }
.item__ic { width: 46px; height: 46px; flex: none; border-radius: 12px; display: grid; place-items: center; background: var(--linea-suave); color: var(--tinta); }
.item span { flex: 1; display: grid; }
.item small { color: var(--suave); }
.rubros { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.rub { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 12px; border-radius: 12px; border: 1.5px solid var(--linea); background: #fff; font-weight: 600; cursor: pointer; text-align: left; }
.rub.activo { border-color: var(--primario); background: var(--primario-50); color: var(--primario-700); }
.dos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.botones { display: flex; justify-content: space-between; gap: 10px; }
.botones .btn-primario { flex: 1; max-width: 260px; min-height: 52px; font-size: 16px; }
.lugar { display: inline-flex; align-items: center; gap: 6px; justify-self: start; padding: 6px 12px; border-radius: 99px; background: var(--fondo); font-weight: 700; font-size: 14px; }
.centro .lugar { justify-self: center; }
.estrellas-xl { display: flex; gap: 6px; }
.estrellas-xl button { width: 58px; height: 58px; border: 0; background: none; padding: 2px; cursor: pointer; transition: transform .15s ease; }
.estrellas-xl button:hover { transform: scale(1.12); }
.estrellas-xl svg { width: 100%; height: 100%; fill: #e4e4ee; transition: fill .15s ease; }
.estrellas-xl .on svg { fill: var(--estrella); }
.etq { font-size: 20px; font-weight: 800; color: var(--tinta); min-height: 28px; }
.cont { justify-self: end; color: var(--suave); }
.mas { border: 1px solid var(--linea); border-radius: 12px; padding: 12px 14px; }
.mas summary { font-weight: 700; cursor: pointer; }
.asp { display: flex; align-items: center; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--linea); }
.asp:last-child { border-bottom: 0; }
.asp__est button { border: 0; background: none; font-size: 24px; color: #e4e4ee; cursor: pointer; padding: 0 2px; }
.asp__est .on { color: var(--estrella); }
.foto { display: grid; place-items: center; min-height: 90px; border: 2px dashed var(--linea); border-radius: 12px; cursor: pointer; color: var(--suave); font-weight: 700; overflow: hidden; }
.foto span { display: inline-flex; align-items: center; gap: 8px; }
.foto img { max-height: 220px; width: 100%; object-fit: cover; }
@media (max-width: 640px) {
  .cal { max-height: 92dvh; border-radius: 20px 20px 0 0; padding: 18px 18px calc(20px + env(safe-area-inset-bottom)); }
  .cal .caja { padding: 4px 0 0; }
  .dos { grid-template-columns: 1fr; }
  .estrellas-xl button { width: 52px; height: 52px; }
}
</style>
