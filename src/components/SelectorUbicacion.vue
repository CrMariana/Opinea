<script setup>
// Selector de ubicación: departamento → provincia → distrito (ubigeo completo del INEI).
// En cada nivel se puede elegir «Todo …» (p. ej. Moquegua → Ilo → Todos los distritos de Ilo).
// La búsqueda muestra la jerarquía completa para distinguir provincia y distrito con el mismo nombre.
// Al elegir, la sección de Tendencias muestra lo más opinado en ese lugar.
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { PAISES, etiquetaUbicacion } from '../data/ubicaciones.js'
import { elegirUbicacion, avisar } from '../store.js'

const emit = defineEmits(['cerrar'])
// Con un solo país (Perú) no se pregunta el país: se empieza por el departamento
const unPais = PAISES.length === 1
const paso = ref(unPais ? 'departamento' : 'pais') // pais | departamento | provincia | distrito
const pais = ref(unPais ? PAISES[0] : null)
const depto = ref(null)
const prov = ref(null)

const departamentos = computed(() => pais.value?.departamentos || [])
const q = ref('')
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
// Búsqueda: departamentos, provincias y distritos, con su jerarquía («Distrito · Ilo, Moquegua»), sin abreviaturas.
// Primero lo que empieza con lo escrito; a igual nombre, primero el nivel más grande
const resultados = computed(() => {
  const t = norm(q.value.trim())
  if (!t) return []
  const out = []
  PAISES.forEach(p => p.departamentos.forEach(d => {
    if (norm(d.nombre).includes(t)) out.push({ key: 'd' + d.nombre, texto: d.nombre, sub: 'Departamento', nivel: 0, d })
    d.provincias.forEach(pr => {
      if (norm(pr.nombre).includes(t)) out.push({ key: 'p' + d.nombre + pr.nombre, texto: pr.nombre, sub: `Provincia · ${d.nombre}`, nivel: 1, d, pr })
      pr.distritos.forEach(di => {
        if (norm(di).includes(t)) out.push({ key: 'di' + d.nombre + pr.nombre + di, texto: di, sub: `Distrito · ${pr.nombre}, ${d.nombre}`, nivel: 2, d, pr, di })
      })
    })
  }))
  const empieza = r => norm(r.texto).startsWith(t)
  return out.sort((a, b) => empieza(b) - empieza(a) || (norm(a.texto) === t ? 0 : 1) - (norm(b.texto) === t ? 0 : 1) || a.nivel - b.nivel).slice(0, 40)
})
function elegirResultado(r) {
  if (r.nivel === 0) return todoDepto(r.d)
  if (r.nivel === 1) return todaProv(r.d, r.pr)
  return elegirDistrito(r.d, r.pr, r.di)
}

function elegirPais(p) { pais.value = p; paso.value = 'departamento' }
function elegirDepto(d) {
  depto.value = d; q.value = ''
  if (!d.provincias.length) return todoDepto(d)
  // Una sola provincia (p. ej. Callao): se pasa directo a sus distritos
  if (d.provincias.length === 1) { prov.value = d.provincias[0]; paso.value = 'distrito' } else paso.value = 'provincia'
}
function elegirProv(pr) { prov.value = pr; q.value = ''; paso.value = 'distrito' }
const todoDepto = d => confirmar({ ciudad: d.ciudad, departamento: d.nombre, etiqueta: d.nombre })
const todaProv = (d, pr) => confirmar({ ciudad: d.ciudad, departamento: d.nombre, provincia: pr.nombre, etiqueta: d.provincias.length > 1 ? etiquetaUbicacion({ departamento: d.nombre, provincia: pr.nombre }) : d.nombre })
const elegirDistrito = (d, pr, di) => confirmar({ ciudad: d.ciudad, departamento: d.nombre, provincia: pr.nombre, distrito: di, etiqueta: etiquetaUbicacion({ departamento: d.nombre, provincia: d.provincias.length > 1 ? pr.nombre : '', distrito: di }) })
function confirmar(opciones) {
  elegirUbicacion(opciones)
  avisar(`Mostrando lo más opinado en ${opciones.etiqueta}`)
  emit('cerrar')
}
function atras() {
  q.value = ''
  if (paso.value === 'distrito') paso.value = depto.value.provincias.length > 1 ? 'provincia' : 'departamento'
  else if (paso.value === 'provincia') paso.value = 'departamento'
  else if (paso.value === 'departamento' && !unPais) paso.value = 'pais'
}
// La lista de cada paso se puede filtrar con el buscador (solo ese nivel)
const filtrar = lista => { const t = norm(q.value.trim()); return t ? lista.filter(x => norm(x).includes(t)) : lista }

const titulo = computed(() => ({ pais: 'Elige tu país', departamento: 'Elige tu ubicación', provincia: depto.value?.nombre, distrito: prov.value?.nombre })[paso.value])
const placeholder = computed(() => ({ provincia: 'Buscar provincia', distrito: 'Buscar distrito' })[paso.value] || 'Buscar departamento, provincia o distrito')

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja sel" role="dialog" aria-modal="true" aria-labelledby="selTitulo">
      <div class="sel__cab">
        <button v-if="paso === 'distrito' || paso === 'provincia' || (paso === 'departamento' && !unPais)" class="sel__atras" aria-label="Atrás" @click="atras"><Icono nombre="izq" :tam="18" /></button>
        <h2 id="selTitulo"><small v-if="paso === 'provincia'">Departamento</small><small v-else-if="paso === 'distrito'">Provincia · {{ depto.nombre }}</small>{{ titulo }}</h2>
        <button class="sel__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
      </div>

      <div class="sel__busca">
        <Icono nombre="buscar" :tam="16" />
        <input v-model="q" :placeholder="placeholder" aria-label="Buscar ubicación" />
      </div>

      <!-- Búsqueda global (desde el primer paso): departamentos, provincias y distritos con su jerarquía -->
      <ul v-if="q.trim() && (paso === 'departamento' || paso === 'pais')" class="sel__lista">
        <li v-for="r in resultados" :key="r.key">
          <button class="sel__op" @click="elegirResultado(r)"><span>{{ r.texto }}<small>{{ r.sub }}</small></span><Icono :nombre="r.nivel === 2 ? 'ubicacion' : 'der'" :tam="16" /></button>
        </li>
        <li v-if="!resultados.length" class="sel__vacio">Sin resultados para "{{ q }}"</li>
      </ul>

      <!-- País -->
      <ul v-else-if="paso === 'pais'" class="sel__lista">
        <li v-for="p in PAISES" :key="p.id"><button class="sel__op" @click="elegirPais(p)"><span>{{ p.nombre }}</span><Icono nombre="der" :tam="16" /></button></li>
      </ul>

      <!-- Departamento -->
      <ul v-else-if="paso === 'departamento'" class="sel__lista">
        <li><button class="sel__op sel__op--todo" @click="confirmar({ ciudad: '', etiqueta: pais.nombre })"><span>Todo {{ pais.nombre }}</span><Icono nombre="ubicacion" :tam="16" /></button></li>
        <li v-for="d in departamentos" :key="d.nombre">
          <button class="sel__op" @click="elegirDepto(d)"><span>{{ d.nombre }}</span><Icono nombre="der" :tam="16" /></button>
        </li>
      </ul>

      <!-- Provincia -->
      <ul v-else-if="paso === 'provincia'" class="sel__lista">
        <li v-if="!q.trim()"><button class="sel__op sel__op--todo" @click="todoDepto(depto)"><span>Todo {{ depto.nombre }}</span><Icono nombre="ubicacion" :tam="16" /></button></li>
        <li v-for="pr in depto.provincias.filter(x => filtrar([x.nombre]).length)" :key="pr.nombre">
          <button class="sel__op" @click="elegirProv(pr)"><span>{{ pr.nombre }}<small>{{ pr.distritos.length }} {{ pr.distritos.length === 1 ? 'distrito' : 'distritos' }}</small></span><Icono nombre="der" :tam="16" /></button>
        </li>
      </ul>

      <!-- Distrito -->
      <ul v-else class="sel__lista">
        <li v-if="!q.trim()"><button class="sel__op sel__op--todo" @click="depto.provincias.length > 1 ? todaProv(depto, prov) : todoDepto(depto)"><span>Todos los distritos{{ depto.provincias.length > 1 ? ' de ' + prov.nombre : '' }}</span><Icono nombre="ubicacion" :tam="16" /></button></li>
        <li v-for="di in filtrar(prov.distritos)" :key="di">
          <button class="sel__op" @click="elegirDistrito(depto, prov, di)"><span>{{ di }}</span></button>
        </li>
        <li v-if="q.trim() && !filtrar(prov.distritos).length" class="sel__vacio">Sin resultados para "{{ q }}"</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.sel { max-width: 440px; display: grid; gap: 12px; grid-template-rows: auto auto 1fr; max-height: min(80dvh, 620px); }
.sel__busca { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px; border: 1px solid var(--linea); border-radius: 12px; color: var(--suave); }
.sel__busca input { flex: 1; min-width: 0; border: 0; outline: 0; font: inherit; font-size: 15px; color: var(--tinta); background: transparent; }
/* Un solo borde al enfocar: el del contenedor (sin el recuadro propio del campo) */
.sel__busca:focus-within { border-color: var(--primario); }
.sel__busca input:focus, .sel__busca input:focus-visible { outline: 0 !important; box-shadow: none !important; border: 0 !important; border-radius: 0; }
.sel__op span { min-width: 0; }
.sel__op small { display: block; color: var(--suave); font-size: 12.5px; font-weight: 500; }
.sel__vacio { color: var(--suave); text-align: center; padding: 14px 0; }
/* Celular: hoja que sube desde abajo */
/* Popup centrado también en celular (no una hoja desde abajo); sin la barrita superior */
.sel::before { content: none !important; display: none !important; }
@media (max-width: 860px) { .velo { place-items: center; padding: 16px; } .sel { max-width: 420px; width: 100%; border-radius: 18px; max-height: min(80dvh, 620px); padding: 20px; } }
.sel__cab { display: flex; align-items: center; gap: 10px; }
.sel__cab h2 { flex: 1; min-width: 0; font-size: 19px; font-weight: 800; }
.sel__cab h2 small { display: block; font-size: 12px; font-weight: 600; color: var(--suave); }
.sel__atras, .sel__x { flex: none; width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.sel__atras:hover, .sel__x:hover { background: var(--linea); }
.sel__lista { list-style: none; margin: 0; padding: 0; overflow-y: auto; display: grid; gap: 0; }
/* Opciones como lista simple con separadores: no parecen otro buscador */
.sel__lista li + li { border-top: 1px solid var(--linea-suave); }
.sel__op { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 13px 4px; border: 0; border-radius: 0; background: none; color: var(--tinta); font-weight: 600; font-size: 15px; text-align: left; cursor: pointer; }
.sel__op:hover { color: var(--primario-700); }
.sel__op svg { color: var(--suave); flex: none; }
.sel__op--todo { color: var(--primario-700); }
.sel__op--todo svg { color: var(--primario); }
</style>
