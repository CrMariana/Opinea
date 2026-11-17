<script setup>
import { computed } from 'vue'
import Icono from './Icono.vue'
const props = defineProps({ pagina: { type: Number, required: true }, total: { type: Number, required: true } })
const emit = defineEmits(['cambiar'])
// Números visibles: 1 … 4 5 6 … 12
const numeros = computed(() => {
  const t = props.total, p = props.pagina, out = []
  for (let i = 1; i <= t; i++) {
    if (i === 1 || i === t || Math.abs(i - p) <= 1) out.push(i)
    else if (out[out.length - 1] !== '…') out.push('…')
  }
  return out
})
const ir = n => { if (n >= 1 && n <= props.total && n !== props.pagina) emit('cambiar', n) }
</script>

<template>
  <nav v-if="total > 1" class="pag" aria-label="Paginación">
    <button class="icono-btn" :disabled="pagina === 1" aria-label="Anterior" @click="ir(pagina - 1)"><Icono nombre="izq" /></button>
    <template v-for="(n, i) in numeros" :key="i">
      <span v-if="n === '…'" class="pag__puntos">…</span>
      <button v-else class="pag__num" :class="{ activo: n === pagina }" :aria-current="n === pagina ? 'page' : null" @click="ir(n)">{{ n }}</button>
    </template>
    <button class="icono-btn" :disabled="pagina === total" aria-label="Siguiente" @click="ir(pagina + 1)"><Icono nombre="der" /></button>
  </nav>
</template>

<style scoped>
.pag { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 28px; }
.pag__num { min-width: 42px; height: 42px; border-radius: 12px; border: 1px solid var(--linea); background: #fff; font-weight: 700; cursor: pointer; transition: all .2s ease; }
.pag__num:hover { border-color: var(--primario); color: var(--primario); }
.pag__num.activo { background: var(--primario); border-color: var(--primario); color: #fff; }
.pag__puntos { color: var(--suave); padding: 0 4px; }
.icono-btn[disabled] { opacity: .35; pointer-events: none; }
</style>
