<script setup>
// Inicio: logo de Opinea y un campo para opinar directo: se escribe, se elige (o se crea) y se abre el popup ya con el lugar.
// La ubicación va junto a TENDENCIAS.
import { ref, computed, watch, onUnmounted } from 'vue'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import { TENDENCIAS } from '../data/tendencias.js'
import { useRouter } from 'vue-router'
import { estado, resumen, abrirCalificar, negocioPorId, ciudadActual, distritoActual, elegirUbicacion, avisar, personas, aUsuario, esVS, actividadDe, haceCuanto } from '../store.js'
import { DEPARTAMENTOS } from '../data/ubicaciones.js'
import { categoriaPorId, CATEGORIAS } from '../data/categorias.js'
import { normalizar } from '../lib/buscar.js'

// Campo «Opina ahora»: desde 2 letras sugiere lugares, temas y categorías.
// Los resultados se pintan en lugar de Tendencias (con pestañas por categoría) y se puede crear lo que no existe.
const q = ref('')
const enfocado = ref(false)
const consulta = computed(() => q.value.trim())
const buscando = computed(() => normalizar(consulta.value).length >= 2)
const porOpiniones = (a, b) => resumen(b).total - resumen(a).total
// Coincide si alguna palabra empieza con lo escrito
const empiezaPalabra = (texto, t) => (' ' + normalizar(texto).replace(/[^a-z0-9ñ]+/g, ' ')).includes(' ' + t)

// Lugares y temas cuyo nombre coincide
const porNombre = computed(() => {
  const t = normalizar(consulta.value)
  if (t.length < 2) return []
  return estado.negocios.filter(n => empiezaPalabra(`${n.nombre} ${n.ciudad} ${n.distrito || ''}`, t))
    .sort((a, b) => (normalizar(b.nombre).startsWith(t) - normalizar(a.nombre).startsWith(t)) || porOpiniones(a, b))
})
// Categorías que coinciden (p. ej. «resta» → Restaurante)
const OPCIONES_CAT = CATEGORIAS.flatMap(c => c.subcategorias.map(sc => ({
  key: c.id + '/' + sc.id, cat: c, sub: sc, nombre: sc.nombre,
  buscar: [sc.nombre, ...(sc.palabras || [])].join(' ')
})))
const categoriasSug = computed(() => {
  const t = normalizar(consulta.value)
  if (t.length < 2) return []
  const rango = o => normalizar(o.nombre).startsWith(t) ? 0 : normalizar(o.nombre).includes(t) ? 1 : 2
  return OPCIONES_CAT.filter(o => empiezaPalabra(o.buscar, t)).sort((a, b) => rango(a) - rango(b)).slice(0, 4)
})
// Ubicaciones que coinciden (p. ej. «ilo» → Ilo, Moquegua): al tocarla, Tendencias pasa a ese lugar
const UBICACIONES = DEPARTAMENTOS.flatMap(d => [
  { key: 'd' + d.nombre, nombre: d.nombre, sub: 'Departamento', ciudad: d.ciudad, distrito: '', etiqueta: d.nombre },
  ...d.distritos.map(di => ({ key: 'di' + d.nombre + di, nombre: di, sub: d.nombre, ciudad: d.ciudad, distrito: di, etiqueta: `${di}, ${d.nombre}` }))
])
const ubicacionesSug = computed(() => {
  const t = normalizar(consulta.value)
  if (t.length < 2) return []
  return UBICACIONES.filter(u => empiezaPalabra(u.nombre, t))
    .sort((a, b) => (normalizar(b.nombre) === t) - (normalizar(a.nombre) === t) || (b.sub === 'Departamento') - (a.sub === 'Departamento'))
    .slice(0, 3)
})
// Personas: por nombre («David») o por @usuario («@davidcruz»). Con «@» al inicio solo se buscan personas
const buscaArroba = computed(() => consulta.value.startsWith('@'))
const personasSug = computed(() => {
  const t = normalizar(consulta.value.replace(/^@+/, '')), h = aUsuario(t)
  if (t.length < 2 && !(buscaArroba.value && h)) return []
  return [...personas.value.values()]
    .filter(p => p.usuario.startsWith(h) || (!buscaArroba.value && empiezaPalabra(p.nombre, t)))
    .sort((a, b) => (b.usuario === h) - (a.usuario === h) || b.opiniones - a.opiniones)
    .slice(0, buscaArroba.value ? 6 : 3)
})
const inicialesDe = t => (t || '?').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase()
function irAPersona(p) {
  q.value = ''
  document.activeElement?.blur?.()
  router.push(p.yo ? '/perfil' : `/@${p.usuario}`)
}
function irAUbicacion(u) {
  elegirUbicacion({ ciudad: u.ciudad, distrito: u.distrito, etiqueta: u.etiqueta })
  avisar(`Mostrando lo más opinado en ${u.etiqueta}`)
  q.value = ''
  document.activeElement?.blur?.()
}
// Lo de una categoría: su opción concreta; si es la genérica (p. ej. «Restaurante»), toda la categoría
// Ubicación elegida (ciudad y, si hay, distrito): Tendencias y categorías muestran solo lo de ese lugar.
// Si en el distrito aún no hay nada, se muestra lo de toda la ciudad. Los temas (libros, series…) no tienen ubicación.
const mismoDistrito = (a, b) => normalizar(a || '') === normalizar(b || '') || (normalizar(b) === 'santiago de surco' && normalizar(a) === 'surco')
function segunUbicacion(lista) {
  if (!ciudadActual.value) return lista
  // Online sin ciudad atiende en todo el Perú: aparece en cualquier ubicación
  const enCiudad = lista.filter(n => n.tipo !== 'lugar' || n.ciudad === ciudadActual.value || (n.online && !n.ciudad))
  if (!distritoActual.value) return enCiudad
  const enDistrito = enCiudad.filter(n => n.tipo !== 'lugar' || (n.online && !n.distrito) || mismoDistrito(n.distrito, distritoActual.value))
  return enDistrito.some(n => n.tipo === 'lugar') ? enDistrito : enCiudad
}
// Lo que coincide por nombre, pero solo de la ubicación elegida (en Moquegua no salen lugares de Chorrillos)
const porNombreAqui = computed(() => segunUbicacion(porNombre.value))
const lugarTxt = computed(() => distritoActual.value || ciudadActual.value)
const deCategoria = o => segunUbicacion(estado.negocios).filter(n => n.categoria === o.cat.id && (n.sub === o.sub.id || o.sub.id === o.cat.subcategorias.find(x => /varios|general/.test(x.id))?.id || o.cat.subcategorias.length === 1))

// Categoría elegida en las sugerencias: Tendencias lista todo lo de esa categoría
const catFiltro = ref(null)
watch(q, v => { if (catFiltro.value && v !== catFiltro.value.nombre) catFiltro.value = null })
function verCategoria(o) {
  catFiltro.value = o
  q.value = o.nombre
  document.activeElement?.blur?.()
}
// Lo que muestra Tendencias: lo de siempre; al buscar, lo que coincide; con categoría, todo lo de esa categoría
const listaCompleta = computed(() => {
  if (catFiltro.value) return deCategoria(catFiltro.value).sort(porOpiniones).map(n => ({ id: n.id, n }))
  if (buscando.value) return resultados.value.map(n => ({ id: n.id, n }))
  return pestana.value === 'consulta' ? comunidades.value : mostrar.value
})
// Pocos elementos para que la portada no tenga mucho scroll; al buscar, se cargan más al bajar (sin cambiar de página)
const POR_TANDA = 5
const cuantos = ref(POR_TANDA)
watch([consulta, catFiltro], () => (cuantos.value = POR_TANDA))
const lista = computed(() => listaCompleta.value.slice(0, Math.min(cuantos.value, 10)))
// Como máximo 10 entradas al buscar (5 al inicio y 5 más al bajar)
const MAX_ENTRADAS = 10
const hayMas = computed(() => (catFiltro.value || buscando.value) && cuantos.value < MAX_ENTRADAS && listaCompleta.value.length > cuantos.value)
// Al bajar: cuando el final de la lista se acerca, carga la siguiente tanda
const finEl = ref(null)
function alBajar() {
  if (!hayMas.value || !finEl.value) return
  if (finEl.value.getBoundingClientRect().top < window.innerHeight + 150) cuantos.value += POR_TANDA
}
window.addEventListener('scroll', alBajar, { passive: true })
onUnmounted(() => window.removeEventListener('scroll', alBajar))
const articulo = nombre => /a$|ía$|ión$|dad$/.test(normalizar(nombre).split(' ')[0]) && !/^dia/.test(normalizar(nombre)) ? 'una' : 'un'
const resultados = computed(() => {
  if (!buscando.value) return []
  const vistos = new Set(), out = []
  for (const n of [...porNombreAqui.value,...categoriasSug.value.flatMap(o => deCategoria(o).sort(porOpiniones))]) {
    if (!vistos.has(n.id)) { vistos.add(n.id); out.push(n) }
  }
  return out.slice(0, 50)
})
const existeIgual = computed(() => porNombre.value.some(n => normalizar(n.nombre) === normalizar(consulta.value)))
const tipoDe = n => { const c = categoriaPorId[n.categoria]; return c?.subcategorias.find(s => s.id === n.sub)?.nombre || c?.nombre || '' }
// Lugares y también temas con ubicación (o «Online»)
const lugarDe = n => n.online ? 'Online' : [n.distrito, n.ciudad].filter(Boolean).join(', ')

// Una página que ya existe: se entra a ella (ahí se puede leer y opinar)
const router = useRouter()
function irAPagina(n) { q.value = ''; router.push(`/negocio/${n.id}`) }
function opinarNuevo() { if (!buscando.value) return; abrirCalificar('', consulta.value, true); q.value = '' }
// Categoría elegida: el popup abre de una con la categoría puesta; solo falta el nombre
function opinarEnCategoria(o) { abrirCalificar('', '', false, o.cat.id, o.sub.id); q.value = '' }
function limpiar() { q.value = '' }
// Enter (la flecha del teclado): entra a la página si el nombre coincide exacto (o va a esa ubicación).
// Si no, solo cierra el teclado para ver los resultados en Tendencias. Crear algo nuevo es siempre con «Crear».
function alEnter() {
  const t = normalizar(consulta.value)
  const p = porNombre.value.find(n => normalizar(n.nombre) === t), u = ubicacionesSug.value.find(x => normalizar(x.nombre) === t)
  const per = personasSug.value.find(x => x.usuario === aUsuario(consulta.value) || normalizar(x.nombre) === t)
  if (buscaArroba.value && per) irAPersona(per)
  else if (p && !buscaArroba.value) irAPagina(p)
  else if (u && !buscaArroba.value) irAUbicacion(u)
  else if (per) irAPersona(per)
  else document.activeElement?.blur?.()
}

const tendencias = computed(() => TENDENCIAS.map(t => ({ ...t, n: negocioPorId(t.id) })).filter(t => t.n))

// Con una ubicación elegida, la sección muestra lo más opinado en ese lugar.
// Pestaña «Opina»: lo que se califica con estrellas (los debates VS y las comunidades no van aquí)
const mostrar = computed(() => (ciudadActual.value
  ? segunUbicacion(estado.negocios.filter(n => n.tipo === 'lugar'))
    .sort((a, b) => resumen(b).total - resumen(a).total).slice(0, 6).map(n => ({ id: n.id, n }))
  : tendencias.value).filter(t => !esVS(t.n) && !t.n.comunidad))
// Pestaña «Consulta»: las comunidades más conversadas (de la ciudad elegida o de todo el Perú)
const pestana = ref('opina')
const comunidades = computed(() => {
  const todas = estado.negocios.filter(n => n.comunidad)
  const aqui = ciudadActual.value ? todas.filter(n => !n.ciudad || n.ciudad === ciudadActual.value) : todas
  return aqui.sort((a, b) => resumen(b).total - resumen(a).total).map(n => ({ id: n.id, n }))
})
const conPestanas = computed(() => !catFiltro.value && !buscando.value)

</script>

<template>
  <div>
    <section class="hero">
      <div class="contenedor hero__in">
        <img src="/logo.svg" alt="Opinea" class="hero__logo" width="260" height="58" />
        <!-- Opinar directo: se escribe aquí mismo, sin abrir antes otro buscador -->
        <div class="hero__cta op-campo" :class="{ activo: enfocado }">
          <span class="op-campo__ic"><Icono nombre="buscar" :tam="20" /></span>
          <input v-model="q" class="op-campo__in" placeholder="Buscar" aria-label="¿Sobre qué quieres opinar?" enterkeyhint="go"
            @focus="enfocado = true" @blur="enfocado = false" @keydown.enter="alEnter" />
          <button v-if="q" type="button" class="op-campo__x" aria-label="Borrar" @mousedown.prevent @click="limpiar"><Icono nombre="cerrar" :tam="16" /></button>
          <!-- Sugerencias: lista compacta con su propio scroll, para que se siga viendo lo de abajo -->
          <Transition name="desp">
          <div v-if="enfocado && buscando && !catFiltro" class="op-res">
            <template v-if="personasSug.length">
              <p class="op-res__tit">Personas</p>
              <button v-for="p in personasSug" :key="p.usuario" type="button" class="op-res__item" @mousedown.prevent @click="irAPersona(p)">
                <span class="op-res__av"><img v-if="p.foto" :src="p.foto" alt="" /><template v-else>{{ inicialesDe(p.nombre) }}</template></span>
                <span class="op-res__t"><strong>{{ p.nombre }}</strong><small>@{{ p.usuario }} · {{ p.opiniones }} {{ p.opiniones === 1 ? 'opinión' : 'opiniones' }}</small></span>
              </button>
            </template>
            <p v-if="buscaArroba && !personasSug.length" class="op-res__nada">No encontramos a {{ consulta }}</p>
            <template v-if="!buscaArroba">
            <template v-if="categoriasSug.length">
              <p class="op-res__tit">Categorías</p>
              <button v-for="o in categoriasSug" :key="o.key" type="button" class="op-res__item op-res__item--cat" @mousedown.prevent @click="verCategoria(o)">
                <span class="op-res__t"><strong>{{ o.nombre }}</strong><small>Ver todo en {{ o.nombre }}</small></span>
                <Icono nombre="der" :tam="15" />
              </button>
            </template>
            <template v-if="porNombreAqui.length">
              <p class="op-res__tit">Lugares y temas</p>
              <button v-for="n in porNombreAqui.slice(0, 5)" :key="n.id" type="button" class="op-res__item" @mousedown.prevent @click="irAPagina(n)">
                <span class="op-res__t"><strong>{{ n.nombre }}</strong><small>{{ tipoDe(n) }}<template v-if="lugarDe(n)"> · {{ lugarDe(n) }}</template></small></span>
                <!-- Tipo de página y qué tan relevante es: votos (debate), comentarios (comunidad) o nota (opiniones) -->
                <span v-if="n.comunidad" class="op-res__dato" :title="`${resumen(n).total} respuestas · Consulta`">{{ resumen(n).total.toLocaleString('en-US') }}<svg class="op-res__chat" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-5 0-9 3.3-9 7.4 0 2.3 1.3 4.4 3.3 5.7L5.6 20.5l4.3-2.3c.7.1 1.4.2 2.1.2 5 0 9-3.3 9-7.5s-4-7.4-9-7.4z" fill="#eef0f4" stroke="#9aa1ad" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="11" r="1.2" fill="#6b7280"/><circle cx="12" cy="11" r="1.2" fill="#6b7280"/><circle cx="16" cy="11" r="1.2" fill="#6b7280"/></svg></span>
                <span v-else-if="resumen(n).vs" class="op-res__dato" :title="`${resumen(n).total} votos · Votación`">{{ resumen(n).total.toLocaleString('en-US') }}<svg class="op-res__barras" viewBox="0 0 18 18" aria-hidden="true"><rect x="1" y="1" width="16" height="16" rx="3" fill="#eef0f4"/><rect x="3.5" y="9" width="3" height="6" rx="1" fill="#2fb36b"/><rect x="7.5" y="4" width="3" height="11" rx="1" fill="#e5484d"/><rect x="11.5" y="7" width="3" height="8" rx="1" fill="#3b82f6"/></svg></span>
                <span v-else-if="resumen(n).promedio > 0" class="op-res__dato op-res__dato--nota" :title="`Nota ${resumen(n).promedio.toFixed(1)} · Opiniones`">{{ resumen(n).promedio.toFixed(1) }}<svg class="op-res__estrella" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2-4.6-4.4 6.3-.9z" fill="#ffc531" stroke="#f0a400" stroke-width="1.2" stroke-linejoin="round"/></svg></span>
                <Icono nombre="der" :tam="15" />
              </button>
            </template>
            <template v-if="ubicacionesSug.length">
              <p class="op-res__tit">Ubicaciones</p>
              <button v-for="u in ubicacionesSug" :key="u.key" type="button" class="op-res__item" @mousedown.prevent @click="irAUbicacion(u)">
                <span class="op-res__ub"><Icono nombre="ubicacion" :tam="17" /></span>
                <span class="op-res__t"><strong>{{ u.nombre }}</strong><small>{{ u.sub === 'Departamento' ? 'Departamento · Perú' : u.sub }} · Ver lo más opinado</small></span>
                <Icono nombre="der" :tam="15" />
              </button>
            </template>
            <button v-if="!existeIgual" type="button" class="op-res__item op-res__crear" @mousedown.prevent @click="opinarNuevo">
              <Icono nombre="mas" :tam="18" /> <span>Crear “{{ consulta }}”</span> <Icono nombre="flecha" :tam="18" class="op-res__flecha" />
            </button>
            </template>
          </div>
          </Transition>
        </div>
        <p class="hero__frase">Tu opinión <b>ayuda</b> a otros a decidir mejor.</p>
      </div>
    </section>

    <!-- Tendencias: al buscar, muestra lo que coincide; si no hay nada, la sección no aparece -->
    <section v-if="lista.length" class="seccion tend-sec">
      <div class="contenedor">
        <div class="titulo-fila">
          <h2 class="titulo"><Icono nombre="tendencia" :tam="17" /> Tendencias<template v-if="catFiltro || buscando"><span class="titulo__q"> · {{ catFiltro ? catFiltro.nombre : consulta }}</span></template><span v-if="lugarTxt" class="titulo__q"> · {{ lugarTxt }}</span></h2>
        </div>
        <Transition name="cambio" mode="out-in">
        <div class="tend-card">
        <div v-if="conPestanas" class="tend-tabs" role="tablist" aria-label="Tendencias">
          <button role="tab" :aria-selected="pestana === 'opina'" :class="{ on: pestana === 'opina' }" @click="pestana = 'opina'"><Icono nombre="estrella" :tam="17" /> Opina</button>
          <button role="tab" :aria-selected="pestana === 'consulta'" :class="{ on: pestana === 'consulta' }" @click="pestana = 'consulta'"><Icono nombre="chat" :tam="17" /> Consulta</button>
        </div>
        <ol :key="catFiltro ? 'cat' + catFiltro.key : buscando ? 'res' : 'tend' + pestana" class="tend">
          <li v-for="(t, k) in lista" :key="t.id" class="tend__item">
            <RouterLink :to="`/negocio/${t.id}`" class="tend__link">
              <span class="tend__n">{{ k + 1 }}</span>
              <span class="tend__t">
                <strong>{{ t.n.nombre }}</strong>
                <span v-if="t.n.comunidad" class="tend__cat">{{ tipoDe(t.n) }} <span class="tend__hace">· {{ haceCuanto(actividadDe(t.n)) }}</span></span>
                <span v-else class="tend__cat">{{ tipoDe(t.n) }}</span>
                <small v-if="!t.n.comunidad"><b>{{ resumen(t.n).total.toLocaleString('es-PE') }}</b> {{ resumen(t.n).vs ? (resumen(t.n).total === 1 ? 'voto' : 'votos') : (resumen(t.n).total === 1 ? 'opinión' : 'opiniones') }}</small>
              </span>
              <!-- Comunidad: cuántos comentarios tiene -->
              <span v-if="t.n.comunidad" class="tend__com"><b>{{ resumen(t.n).total.toLocaleString('es-PE') }}</b><Icono nombre="chat" :tam="16" /></span>
              <!-- Debate VS: porcentaje de la opción que va ganando -->
              <span v-else-if="resumen(t.n).vs" class="tend__vs"><b>{{ Math.max(...resumen(t.n).vs.pct) }}%</b><small>{{ t.n.opciones[resumen(t.n).vs.pct[0] >= resumen(t.n).vs.pct[1] ? 0 : 1] }}</small></span>
              <Nota v-else :valor="resumen(t.n).promedio" :decimales="1" tam="sm" />
            </RouterLink>
          </li>
        </ol>
        </div>
        </Transition>
        <div v-if="hayMas" ref="finEl" class="cargando" aria-hidden="true"><span></span><span></span><span></span></div>
      </div>
    </section>
    <!-- Ubicación sin nada todavía (p. ej. Moquegua): se avisa en vez de mostrar lugares de otra ciudad -->
    <section v-else-if="lugarTxt" class="seccion tend-sec">
      <div class="contenedor">
        <h2 class="titulo"><Icono nombre="tendencia" :tam="17" /> Tendencias<span class="titulo__q"> · {{ lugarTxt }}</span></h2>
        <p class="tend-vacio">Aún no hay opiniones<template v-if="catFiltro || buscando"> de «{{ catFiltro ? catFiltro.nombre : consulta }}»</template> en {{ lugarTxt }}. ¡Sé la primera persona en opinar!</p>
        <!-- Lo escrito es una ubicación (p. ej. «ILO»): se ofrece ir a ella -->
        <div v-if="buscando && !catFiltro && ubicacionesSug.length" class="tend-ubic">
          <button v-for="u in ubicacionesSug.slice(0, 2)" :key="u.key" type="button" class="tend-ubic__btn" @click="irAUbicacion(u)">
            <Icono nombre="ubicacion" :tam="17" /> Ver lo más opinado en {{ u.etiqueta }}
          </button>
        </div>
      </div>
    </section>

  </div>
</template>

<style scoped>
/* Logo + campo al centro de la pantalla; Tendencias queda más abajo */
.hero { min-height: calc(44dvh - 68px); display: grid; align-content: center; padding: 40px 0 8px; text-align: center; }
/* Tendencias más abajo, con aire respecto al botón */
.tend-sec { padding-top: 28px; }
.tend-ubic { display: grid; gap: 8px; margin-top: 12px; }
.tend-ubic__btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 14px; border: 1px solid var(--primario-200); border-radius: 12px; background: var(--primario-50); color: var(--primario-700); font: inherit; font-weight: 600; font-size: 15px; cursor: pointer; }
.tend-ubic__btn:hover { background: #fff; }
.tend-vacio { margin-top: 12px; padding: 22px 18px; border: 1px dashed var(--linea); border-radius: 14px; color: var(--suave); text-align: center; font-size: 15px; }
@media (max-width: 640px) { .tend-sec { padding-top: 24px; } }
.hero__in { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; }
.hero__logo { height: clamp(44px, 6vw, 60px); width: auto; margin-bottom: 26px; }
.hero__icono { filter: brightness(0) invert(1); }

/* Entrada animada: cada bloque sube y aparece en secuencia */
@keyframes subir { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
.hero__in > * { animation: subir .7s cubic-bezier(.2, .8, .2, 1) both; }
.hero__logo { animation-delay: .05s; }
.hero__cta { animation-delay: .2s; }
@media (prefers-reduced-motion: reduce) { .hero__in > * { animation: none; } }
.hero__cta { height: 56px; padding: 0 40px; border-radius: 16px; font-size: 18px; box-shadow: 0 10px 24px -14px rgba(97, 20, 240, .6); }
.hero__buscar { width: 100%; max-width: 520px; margin-top: 18px; text-align: left; }
/* Campo «Opina ahora»: se escribe directo; mismo tamaño que el botón morado */
.op-campo { position: relative; width: 100%; max-width: 520px; padding: 0 18px !important; display: flex; align-items: center; gap: 10px; background: #fff; border: 1.5px solid var(--linea); box-shadow: 0 8px 22px -16px rgba(20, 10, 60, .35) !important; text-align: left; cursor: text; transition: border-color .15s, box-shadow .15s; }
/* Solo al tocarlo para escribir se pone morado */
/* Frase debajo del buscador */
/* Como la línea de Google bajo su buscador: texto pequeño, gris y una palabra en color */
/* El buscador (y su lista de sugerencias) siempre por encima de la frase */
.hero__cta.op-campo { z-index: 30; }
.hero__frase { position: relative; z-index: 0; margin-top: 18px; font-size: 12.5px; line-height: 1.4; font-weight: 400; color: #70757A; text-align: center; letter-spacing: .01em; }
.hero__frase b { color: var(--primario); font-weight: 400; }
.op-campo.activo { border-color: var(--primario); box-shadow: 0 0 0 4px var(--primario-100), 0 10px 24px -14px rgba(97, 20, 240, .6) !important; }
.op-campo__ic { flex: none; display: grid; color: var(--suave); transition: color .15s; }
.op-campo.activo .op-campo__ic { color: var(--primario); }
.op-campo__in { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; font: inherit; font-size: 17px; font-weight: 600; color: var(--tinta); }
.op-campo__in:focus, .op-campo__in:focus-visible { outline: 0 !important; box-shadow: none !important; border: 0 !important; }
.op-campo__in::placeholder { color: var(--suave); font-weight: 500; opacity: 1; }
.op-campo__x { flex: none; width: 30px; height: 30px; margin-right: -6px; border: 0; border-radius: 50%; background: none; color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.op-campo__x:hover { background: var(--linea-suave); color: var(--tinta); }
/* Sugerencias: tarjeta compacta con scroll propio (no tapa toda la pantalla) */
.op-res { position: absolute; z-index: 20; left: -2px; right: -2px; top: calc(100% + 8px); max-height: min(260px, 36dvh); overflow-y: auto; overscroll-behavior: contain; padding: 10px 8px 8px; background: #fff; border: 1px solid var(--linea); border-radius: 16px; box-shadow: 0 18px 40px -18px rgba(20, 10, 60, .35); display: grid; gap: 2px; text-align: left; }
.op-res__tit { margin: 6px 0 4px 10px; font-size: 11.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--suave); }
.op-res__tit:first-child { margin-top: 0; }
.op-res__item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 0; border-radius: 10px; background: none; font: inherit; text-align: left; cursor: pointer; color: var(--suave); }
.op-res__item:hover { background: var(--primario-50); }
.op-res__item--cat { background: var(--fondo); margin-bottom: 2px; }
.op-res__av { flex: none; width: 32px; height: 32px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--degradado); color: #fff; font-size: 12.5px; font-weight: 700; }
.op-res__av img { width: 100%; height: 100%; object-fit: cover; }
.op-res__nada { margin: 4px 10px 6px; font-size: 14px; color: var(--suave); }
.op-res__dato { flex: none; display: inline-flex; align-items: center; gap: 5px; font-size: 15px; font-weight: 800; color: var(--tinta); font-variant-numeric: tabular-nums; }
.op-res__dato--nota { font-size: 19px; }
.op-res__chat { width: 21px; height: 21px; }
.op-res__barras { width: 18px; height: 18px; }
.op-res__estrella { width: 22px; height: 22px; }
.op-res__ub { flex: none; display: grid; color: var(--primario); }
.op-res__item--cat strong { color: var(--primario-700) !important; }
.op-res__t { flex: 1; min-width: 0; display: grid; }
.op-res__t strong { font-size: 15px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.op-res__t small { color: var(--suave); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.op-res__crear { margin-top: 6px; min-height: 50px; padding: 0 16px !important; gap: 12px !important; border-radius: 12px !important; background: var(--primario-50) !important; color: var(--primario-700) !important; font-weight: 700; font-size: 15px; }
.op-res__crear:first-child { margin-top: 0; }
.op-res__crear:hover { background: var(--primario-100) !important; }
.op-res__crear span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.op-res__flecha { flex: none; }
.desp-enter-active, .desp-leave-active { transition: opacity .15s ease, transform .15s ease; }
.desp-enter-from, .desp-leave-to { opacity: 0; transform: translateY(-4px); }
/* Cargando más al bajar: tres puntitos discretos */
.cargando { display: flex; justify-content: center; gap: 6px; padding: 18px 0 6px; }
.cargando span { width: 6px; height: 6px; border-radius: 50%; background: var(--primario-200); animation: punto 1s infinite ease-in-out; }
.cargando span:nth-child(2) { animation-delay: .15s; }
.cargando span:nth-child(3) { animation-delay: .3s; }
@keyframes punto { 0%, 80%, 100% { opacity: .3; } 40% { opacity: 1; } }
.ver-todos { display: flex; align-items: center; justify-content: center; gap: 4px; margin-top: 12px; padding: 10px; color: var(--primario-700); font-weight: 700; font-size: 14.5px; }
.titulo__q { color: var(--primario-700); font-weight: 700; }
/* Resultados: categorías como chips (abren el popup con la categoría puesta) y lista con el diseño de Tendencias */
.cats { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.cats__chip { display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 14px; border: 1px solid var(--primario-200); border-radius: 99px; background: #fff; color: var(--primario-700); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; transition: background .15s; }
.cats__chip:hover { background: var(--primario-50); }
/* Cambio suave entre Tendencias y resultados */
.cambio-enter-active, .cambio-leave-active { transition: opacity .18s ease, transform .18s ease; }
.cambio-enter-from { opacity: 0; transform: translateY(6px); }
.cambio-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .cambio-enter-active, .cambio-leave-active { transition: none; } }
button.tend__link { width: 100%; border: 0; background: none; font: inherit; text-align: left; cursor: pointer; color: inherit; }
.tend__ic { flex: none; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.res-accion { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; height: 48px; margin: 14px 0 0; border: 1.5px dashed var(--primario-200); border-radius: 14px; background: #fff; color: var(--primario-700); font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }
.res-accion:hover { background: var(--primario-50); }
.res-vacio { color: var(--suave); text-align: center; padding: 22px 16px; list-style: none; }

.titulo { display: flex; align-items: center; gap: 7px; font-size: 16px; font-weight: 600; color: var(--suave); margin-bottom: 12px; }
/* Título tenue: gris y sin tanto peso, para que el protagonista sea el buscador */
.titulo svg { color: var(--suave); }
.titulo-fila { display: flex; align-items: baseline; justify-content: flex-start; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
.coma { margin-left: -4px; color: var(--suave); font-weight: 800; }
.titulo-fila .titulo { margin-bottom: 0; }
.ubi { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--tinta); font-weight: 700; font-size: 13.5px; cursor: pointer; max-width: 200px; }
.ubi svg { flex: none; color: var(--primario); }
/* Ubicación como texto subrayado: se ve que se puede tocar para cambiarla */
.ubi-link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: var(--primario-700); font-weight: 600; font-size: 15px; cursor: pointer; }
.ubi.on { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.sub-tend { color: var(--suave); font-size: 13.5px; margin: -4px 0 10px; }

/* Tendencias: una sola lista blanca, con separadores finos */
.tend { list-style: none; margin: 0; padding: 4px 0; background: #fff; border-radius: 18px; box-shadow: var(--sombra-sm); }
.tend__item { display: flex; align-items: center; }
.tend__item + .tend__item { border-top: 1px solid var(--linea-suave); }
.tend__link { flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; padding: 14px 18px; }
.tend__link:hover strong { color: var(--primario-700); }
.tend__n { flex: none; width: 22px; font-size: 15px; font-weight: 700; color: var(--tenue); text-align: center; }
.tend__t { flex: 1; min-width: 0; display: grid; gap: 2px; }
.tend__t strong { font-size: 15.5px; line-height: 1.3; color: var(--tinta); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.tend__t small { font-size: 13px; color: var(--suave); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* Debajo del título: la categoría en morado y, debajo, las opiniones */
.tend__cat { font-size: 13.5px; font-weight: 600; color: var(--primario-700); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend__t b { font-weight: 600; color: var(--texto); }

.carrusel { grid-auto-columns: minmax(290px, 1fr); }

@media (max-width: 640px) {
  .hero { min-height: calc(40dvh - 60px); padding: 28px 0 4px; }
  .hero__cta { width: 100%; }
  /* Más espacio para el título: una consulta de hasta 50 caracteres entra en 2 líneas */
  .tend__link { gap: 10px; padding: 13px 14px 13px 10px; }
  .tend__n { width: 18px; }
  .tend__t strong { font-size: 15px; }
}
.tend__vs { flex: none; display: grid; justify-items: end; line-height: 1.15; max-width: 96px; }
.tend__vs b { font-size: 15px; font-weight: 700; color: var(--tinta); }
.tend__vs small { font-size: 11.5px; font-weight: 600; color: var(--primario-700); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend-card { background: #fff; border-radius: 18px; box-shadow: var(--sombra-sm); overflow: hidden; }
.tend-card .tend { box-shadow: none; background: none; border-radius: 0; }
.tend-tabs { display: flex; justify-content: center; gap: 4px; padding: 8px 10px 0; border-bottom: 1px solid var(--linea-suave); }
.tend-tabs button { display: inline-flex; align-items: center; gap: 7px; padding: 12px 18px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--suave); font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; margin-bottom: -1px; }
.tend-tabs button.on { color: var(--tinta); font-weight: 700; border-bottom-color: var(--tinta); }
.tend__hace { color: var(--suave); font-weight: 400; }
.tend__com { flex: none; display: inline-flex; align-items: center; gap: 5px; font-size: 15px; color: var(--tinta); }
.tend__com b { font-weight: 700; }
.tend__com svg { color: var(--tinta); }
</style>
