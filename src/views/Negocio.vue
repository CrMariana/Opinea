<script setup>
import { computed, ref, watch } from 'vue'
import Icono from '../components/Icono.vue'
import Estrellas from '../components/Estrellas.vue'
import Paginacion from '../components/Paginacion.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import { negocioPorId, resumen, distanciaKm, estado, alternarSeguir, alternarMeGusta, avisar } from '../store.js'
import { categoriaPorId, subcategoria, foto, ATRIBUTOS } from '../data/categorias.js'

const props = defineProps({ id: String })
const n = computed(() => negocioPorId(props.id))
const cat = computed(() => n.value && categoriaPorId[n.value.categoria])
const sub = computed(() => n.value && subcategoria(n.value.categoria, n.value.sub))
const r = computed(() => n.value ? resumen(n.value) : null)
const km = computed(() => { const d = n.value ? distanciaKm(n.value) : null; return d != null && d < 300 ? d : null })
const sigo = computed(() => estado.siguiendo.includes(props.id))

// Promedio por aspecto (limpieza, atención…)
const aspectos = computed(() => {
  if (!n.value) return []
  return cat.value.aspectos.map(a => {
    const v = n.value.resenas.map(x => x.aspectos?.[a]).filter(Boolean)
    return { a, v: v.length ? v.reduce((s, x) => s + x, 0) / v.length : r.value.promedio }
  })
})

// Opiniones con filtro por estrellas y paginación
const filtroEstrellas = ref(0)
const pagina = ref(1)
const POR = 4
const opiniones = computed(() => (n.value?.resenas || []).filter(x => !filtroEstrellas.value || x.estrellas === filtroEstrellas.value))
const totalPag = computed(() => Math.max(1, Math.ceil(opiniones.value.length / POR)))
const visibles = computed(() => opiniones.value.slice((pagina.value - 1) * POR, pagina.value * POR))
watch(filtroEstrellas, () => (pagina.value = 1))
watch(() => props.id, () => { pagina.value = 1; filtroEstrellas.value = 0 })

const parecidos = computed(() => n.value ? estado.negocios
  .filter(x => x.categoria === n.value.categoria && x.id !== n.value.id)
  .sort((a, b) => (b.ciudad === n.value.ciudad) - (a.ciudad === n.value.ciudad) || resumen(b).promedio - resumen(a).promedio)
  .slice(0, 6) : [])

async function compartir() {
  const datos = { title: n.value.nombre, text: `${n.value.nombre} tiene ${r.value.promedio.toFixed(1)}★ en Opinea`, url: location.href }
  try {
    if (navigator.share) await navigator.share(datos)
    else { await navigator.clipboard.writeText(location.href); avisar('Enlace copiado') }
  } catch { /* el usuario canceló */ }
}
function seguir() { alternarSeguir(props.id); avisar(sigo.value ? `Ahora sigues a ${n.value.nombre}` : 'Dejaste de seguir') }
const hace = iso => { const d = Math.round((Date.now() - new Date(iso)) / 864e5); return d <= 0 ? 'Hoy' : d === 1 ? 'Ayer' : d < 30 ? `Hace ${d} días` : new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }) }
const distTxt = d => d == null ? '' : d < 1 ? `${Math.round(d * 1000)} m de ti` : `${d < 100 ? d.toFixed(1) : Math.round(d)} km de ti`
const fallo = ref(false)
</script>

<template>
  <div v-if="n">
    <section class="portada" :style="{ '--c': cat.color }">
      <img v-if="!fallo" :src="foto(n.foto, 1600)" :alt="n.nombre" @error="fallo = true" />
      <div class="portada__velo"></div>
      <div class="contenedor portada__info aparecer">
        <RouterLink :to="{ path: '/buscar', query: { cat: n.categoria } }" class="portada__cat"><Icono :nombre="cat.icono" :tam="15" /> {{ sub?.nombre || cat.nombre }}</RouterLink>
        <h1>{{ n.nombre }} <Icono v-if="n.verificado" nombre="verificado" :tam="28" class="ok" /></h1>
        <div class="portada__nota">
          <strong>{{ r.promedio.toFixed(1) }}</strong><Estrellas :valor="r.promedio" :tam="20" />
          <span>{{ r.total.toLocaleString('es-PE') }} opiniones</span>
        </div>
        <p class="portada__meta">
          <span><Icono nombre="ubicacion" :tam="16" /> {{ n.distrito }}, {{ n.ciudad }}</span>
          <span v-if="km != null"><Icono nombre="objetivo" :tam="16" /> {{ distTxt(km) }}</span>
          <span><b>{{ 'S/'.repeat(n.precio) }}</b> · nivel de precio</span>
        </p>
      </div>
    </section>

    <div class="contenedor ficha">
      <div class="ficha__main">
        <div class="acciones">
          <RouterLink :to="`/calificar/${n.id}`" class="btn btn-primario"><Icono nombre="estrella" :tam="18" /> Calificar</RouterLink>
          <button class="btn btn-claro" :class="{ seguido: sigo }" @click="seguir"><Icono nombre="corazon" :tam="18" :relleno="sigo" /> {{ sigo ? 'Siguiendo' : 'Seguir' }}</button>
          <button class="btn btn-claro" @click="compartir"><Icono nombre="compartir" :tam="18" /> Compartir</button>
        </div>

        <section class="bloque tarjeta">
          <h2>Acerca de</h2>
          <p>{{ n.descripcion }}</p>
          <div v-if="n.atributos.length" class="attrs">
            <span v-for="a in n.atributos" :key="a" class="attr"><Icono nombre="check" :tam="15" /> {{ ATRIBUTOS[a] }}</span>
          </div>
        </section>

        <section class="bloque tarjeta" id="opiniones">
          <div class="op-cab">
            <h2>Opiniones</h2>
            <div class="chips">
              <button class="chip" :class="{ activo: !filtroEstrellas }" @click="filtroEstrellas = 0">Todas</button>
              <button v-for="e in [5, 4, 3, 2, 1]" :key="e" class="chip" :class="{ activo: filtroEstrellas === e }" @click="filtroEstrellas = e">{{ e }} ★</button>
            </div>
          </div>
          <TransitionGroup name="pagina" tag="div" class="ops">
            <article v-for="o in visibles" :key="o.id" class="op">
              <div class="op__cab">
                <span class="op__av" :style="{ background: o.color }">{{ o.autor[0] }}</span>
                <div><strong>{{ o.autor }} <span v-if="o.propia" class="etiqueta">Tú</span></strong><small>{{ hace(o.fecha) }}</small></div>
                <Estrellas :valor="o.estrellas" :tam="15" class="op__est" />
              </div>
              <p>{{ o.texto }}</p>
              <img v-if="o.foto" :src="o.foto" class="op__foto" alt="Foto de la opinión" />
              <div v-if="o.aspectos" class="op__asp">
                <span v-for="(v, k) in o.aspectos" :key="k">{{ k }} <b>{{ v }}★</b></span>
              </div>
              <button class="op__util" :class="{ activo: estado.meGusta.includes(o.id) }" @click="alternarMeGusta(o)">
                <Icono nombre="pulgar" :tam="16" /> Útil · {{ o.likes }}
              </button>
            </article>
          </TransitionGroup>
          <p v-if="!opiniones.length" class="vacio">Aún no hay opiniones con {{ filtroEstrellas }} estrellas.</p>
          <Paginacion :pagina="pagina" :total="totalPag" @cambiar="p => (pagina = p)" />
        </section>
      </div>

      <aside class="ficha__lado">
        <section class="bloque tarjeta resumen">
          <div class="resumen__nota">
            <strong>{{ r.promedio.toFixed(1) }}</strong>
            <div><Estrellas :valor="r.promedio" :tam="18" /><span>{{ r.total.toLocaleString('es-PE') }} opiniones</span></div>
          </div>
          <div class="barras">
            <button v-for="e in [5, 4, 3, 2, 1]" :key="e" class="barra" @click="filtroEstrellas = e; $el.ownerDocument.getElementById('opiniones')?.scrollIntoView({ behavior: 'smooth' })">
              <span>{{ e }}★</span>
              <span class="barra__t"><i :style="{ width: (r.total ? r.conteo[e - 1] / r.total * 100 : 0) + '%' }"></i></span>
              <span class="barra__n">{{ r.conteo[e - 1] }}</span>
            </button>
          </div>
          <div class="aspectos">
            <div v-for="x in aspectos" :key="x.a" class="aspecto">
              <span>{{ x.a }}</span><b>{{ x.v.toFixed(1) }}</b>
              <span class="barra__t"><i :style="{ width: x.v / 5 * 100 + '%' }"></i></span>
            </div>
          </div>
        </section>
        <section class="bloque tarjeta" v-if="!n.verificado">
          <h3 style="font-size:16px;margin-bottom:6px">¿Es tu negocio?</h3>
          <p style="font-size:14px;color:var(--suave);margin-bottom:12px">Reclama esta página para responder opiniones y obtener el sello verificado.</p>
          <button class="btn btn-claro btn-sm btn-bloque" @click="avisar('Te contactaremos para verificar tu negocio')">Reclamar página</button>
        </section>
      </aside>
    </div>

    <section v-if="parecidos.length" class="seccion" style="padding-top:10px">
      <div class="contenedor">
        <div class="seccion-titulo"><h2>Similares que te pueden gustar</h2></div>
        <div class="carrusel"><TarjetaNegocio v-for="p in parecidos" :key="p.id" :negocio="p" /></div>
      </div>
    </section>
  </div>
  <div v-else class="contenedor" style="padding:60px 20px;text-align:center">
    <h2>No encontramos este negocio</h2>
    <RouterLink to="/buscar" class="btn btn-primario" style="margin-top:16px">Explorar negocios</RouterLink>
  </div>
</template>

<style scoped>
.portada { position: relative; min-height: 360px; display: flex; align-items: end; background: color-mix(in srgb, var(--c) 70%, black); color: #fff; overflow: hidden; }
.portada > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.portada__velo { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(8,8,17,.92) 0%, rgba(8,8,17,.45) 55%, rgba(8,8,17,.1) 100%); }
.portada__info { position: relative; padding-top: 80px; padding-bottom: 28px; display: grid; gap: 10px; }
.portada__cat { justify-self: start; display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 99px; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.25); font-size: 13px; font-weight: 700; }
.portada h1 { color: #fff; font-size: clamp(30px, 5vw, 52px); font-weight: 800; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ok { color: #c9b2ff; }
.portada__nota { display: flex; align-items: center; gap: 10px; }
.portada__nota strong { font-size: 26px; }
.portada__nota span { color: rgba(255,255,255,.85); }
.portada__meta { display: flex; flex-wrap: wrap; gap: 8px 18px; color: rgba(255,255,255,.88); font-size: 15px; }
.portada__meta span { display: inline-flex; align-items: center; gap: 6px; }

.ficha { display: grid; grid-template-columns: 1fr 340px; gap: 24px; align-items: start; padding-top: 22px; padding-bottom: 20px; }
.ficha__main, .ficha__lado { display: grid; gap: 18px; min-width: 0; }
.ficha__lado { position: sticky; top: 88px; }
.acciones { display: flex; gap: 10px; flex-wrap: wrap; }
.seguido { color: #e11d48 !important; border-color: #fecdd3 !important; background: #fff1f2 !important; }
.bloque { padding: 22px; }
.bloque h2 { font-size: 20px; margin-bottom: 10px; }
.attrs { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.attr { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 10px; background: var(--fondo); font-size: 14px; font-weight: 600; }
.attr svg { color: var(--primario); }

.op-cab { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 6px; }
.op-cab h2 { margin: 0; }
.ops { display: grid; }
.op { padding: 18px 0; border-bottom: 1px solid var(--linea); display: grid; gap: 10px; }
.op:last-child { border-bottom: 0; }
.op__cab { display: flex; align-items: center; gap: 10px; }
.op__cab strong { display: flex; align-items: center; gap: 6px; font-size: 15px; color: var(--tinta); }
.op__cab small { color: var(--suave); font-size: 13px; }
.op__av { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 800; flex: none; }
.op__est { margin-left: auto; }
.op__foto { max-height: 220px; border-radius: 12px; object-fit: cover; }
.op__asp { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 13px; color: var(--suave); }
.op__asp b { color: var(--tinta); }
.op__util { justify-self: start; display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--linea); background: #fff; border-radius: 99px; padding: 6px 12px; font-size: 13px; font-weight: 600; cursor: pointer; color: var(--suave); }
.op__util.activo { color: var(--primario); border-color: var(--primario); background: var(--primario-50); }
.vacio { color: var(--suave); padding: 16px 0; }

.resumen__nota { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.resumen__nota strong { font-size: 52px; font-weight: 800; color: var(--tinta); line-height: 1; }
.resumen__nota div { display: grid; gap: 4px; color: var(--suave); font-size: 14px; }
.barras { display: grid; gap: 6px; margin-bottom: 18px; }
.barra { display: grid; grid-template-columns: 32px 1fr 44px; align-items: center; gap: 10px; border: 0; background: none; padding: 2px 0; cursor: pointer; font-size: 13.5px; font-weight: 600; color: var(--texto); text-align: left; }
.barra__t { display: block; height: 8px; border-radius: 99px; background: var(--fondo); overflow: hidden; }
.barra__t i { display: block; height: 100%; border-radius: inherit; background: var(--estrella); transition: width .6s ease; }
.barra__n { text-align: right; color: var(--suave); }
.aspectos { display: grid; gap: 10px; border-top: 1px solid var(--linea); padding-top: 16px; }
.aspecto { display: grid; grid-template-columns: 1fr auto; gap: 4px 10px; font-size: 14px; }
.aspecto .barra__t { grid-column: 1 / -1; }
.aspecto .barra__t i { background: var(--primario); }

@media (max-width: 960px) {
  .ficha { grid-template-columns: 1fr; }
  .ficha__lado { position: static; order: -1; }
  .portada { min-height: 300px; }
}
@media (max-width: 640px) {
  .acciones .btn { flex: 1; padding: 0 10px; }
  .bloque { padding: 18px; }
}
</style>
