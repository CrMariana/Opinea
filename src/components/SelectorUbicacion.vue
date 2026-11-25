<script setup>
// Selector de ubicación: país → departamento → distrito (pedido de Mariana).
// Al elegir, la sección de Tendencias muestra lo más opinado en ese lugar.
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { PAISES } from '../data/ubicaciones.js'
import { elegirUbicacion, avisar } from '../store.js'

const emit = defineEmits(['cerrar'])
// Con un solo país (Perú) no se pregunta el país: se empieza por el departamento
const unPais = PAISES.length === 1
const paso = ref(unPais ? 'departamento' : 'pais') // pais | departamento | distrito
const pais = ref(unPais ? PAISES[0] : null)
const depto = ref(null)

const departamentos = computed(() => pais.value?.departamentos || [])
// Búsqueda: cualquier departamento o distrito del país (y el país), sin importar tildes ni mayúsculas
const q = ref('')
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const resultados = computed(() => {
  const t = norm(q.value.trim())
  if (!t) return []
  const out = []
  PAISES.forEach(p => {
    if (norm(p.nombre).includes(t)) out.push({ key: 'p' + p.id, texto: p.nombre, sub: 'País', tipo: 'pais', pais: p })
    p.departamentos.forEach(d => {
      if (norm(d.nombre).includes(t)) out.push({ key: 'd' + d.nombre, texto: d.nombre, sub: 'Departamento', tipo: 'depto', depto: d })
      d.distritos.forEach(di => {
        if (norm(di).includes(t)) out.push({ key: 'di' + d.nombre + di, texto: di, sub: d.nombre, tipo: 'distrito', depto: d, distrito: di })
      })
    })
  })
  return out.slice(0, 40)
})
function elegirResultado(r) {
  if (r.tipo === 'pais') return confirmar({ ciudad: '', etiqueta: r.texto })
  if (r.tipo === 'depto') return confirmar({ ciudad: r.depto.ciudad, etiqueta: r.depto.nombre })
  return confirmar({ ciudad: r.depto.ciudad, distrito: r.distrito, etiqueta: `${r.distrito}, ${r.depto.nombre}` })
}

function elegirPais(p) { pais.value = p; paso.value = 'departamento' }
function elegirDepto(d) {
  depto.value = d
  // Sin distritos cargados: el departamento completo es la elección
  if (!d.distritos.length) return confirmar({ ciudad: d.ciudad, etiqueta: d.nombre })
  paso.value = 'distrito'
}
function elegirDistrito(distrito) {
  confirmar({ ciudad: depto.value.ciudad, distrito, etiqueta: `${distrito}, ${depto.value.nombre}` })
}
function confirmar(opciones) {
  elegirUbicacion(opciones)
  avisar(`Mostrando lo más opinado en ${opciones.etiqueta}`)
  emit('cerrar')
}
function atras() {
  q.value = ''
  if (paso.value === 'distrito') paso.value = 'departamento'
  else if (paso.value === 'departamento' && !unPais) paso.value = 'pais'
}

const titulo = computed(() => ({ pais: 'Elige tu país', departamento: 'Elige tu ubicación', distrito: 'Elige tu distrito' })[paso.value])

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja sel" role="dialog" aria-modal="true" aria-labelledby="selTitulo">
      <div class="sel__cab">
        <button v-if="paso === 'distrito' || (paso === 'departamento' && !unPais)" class="sel__atras" aria-label="Atrás" @click="atras"><Icono nombre="izq" :tam="18" /></button>
        <h2 id="selTitulo">{{ titulo }}</h2>
        <button class="sel__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
      </div>

      <div class="sel__busca">
        <Icono nombre="buscar" :tam="16" />
        <input v-model="q" :placeholder="paso === 'distrito' ? 'Buscar distrito' : 'Buscar ubicación'" aria-label="Buscar ubicación" />
      </div>

      <!-- Búsqueda global: departamentos y distritos que coinciden -->
      <ul v-if="q.trim()" class="sel__lista">
        <li v-for="r in resultados" :key="r.key">
          <button class="sel__op" @click="elegirResultado(r)"><span>{{ r.texto }}</span><small>{{ r.sub }}</small></button>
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

      <!-- Distrito -->
      <ul v-else class="sel__lista">
        <li><button class="sel__op sel__op--todo" @click="confirmar({ ciudad: depto.ciudad, etiqueta: depto.nombre })"><span>Todo {{ depto.nombre }}</span><Icono nombre="ubicacion" :tam="16" /></button></li>
        <li v-for="d in depto.distritos" :key="d">
          <button class="sel__op" @click="elegirDistrito(d)"><span>{{ d }}</span></button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.sel { max-width: 440px; display: grid; gap: 12px; grid-template-rows: auto auto 1fr; max-height: min(80dvh, 620px); }
.sel__busca { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px; border: 1px solid var(--linea); border-radius: 12px; color: var(--suave); }
.sel__busca input { flex: 1; min-width: 0; border: 0; outline: 0; font: inherit; font-size: 15px; color: var(--tinta); background: transparent; }
.sel__op small { display: block; color: var(--suave); font-size: 12.5px; font-weight: 500; }
.sel__vacio { color: var(--suave); text-align: center; padding: 14px 0; }
/* Celular: hoja que sube desde abajo */
/* Popup centrado también en celular (no una hoja desde abajo); sin la barrita superior */
.sel::before { content: none !important; display: none !important; }
@media (max-width: 860px) { .velo { place-items: center; padding: 16px; } .sel { max-width: 420px; width: 100%; border-radius: 18px; max-height: min(80dvh, 620px); padding: 20px; } }
.sel__cab { display: flex; align-items: center; gap: 10px; }
.sel__cab h2 { flex: 1; font-size: 19px; font-weight: 800; }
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
