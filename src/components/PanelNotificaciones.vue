<script setup>
// Panel de notificaciones (se abre con la campana de la cabecera).
// Al abrirlo se marcan como leídas; las que eran nuevas se siguen resaltando mientras está abierto.
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import { notis, marcarLeidas, abrirNoti } from '../lib/notificaciones.js'
import { haceCuanto } from '../store.js'

const emit = defineEmits(['cerrar'])
const router = useRouter()
const nuevas = ref(new Set(notis.value.filter(n => !n.leida).map(n => n.id)))
onMounted(() => { marcarLeidas(); window.addEventListener('keydown', alTeclear) })
onUnmounted(() => window.removeEventListener('keydown', alTeclear))
const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }

const ICONO = { aval: 'verificado', respuesta: 'chat', pagina: 'campana', persona: 'usuario' }
function ir(n) { abrirNoti(n); emit('cerrar'); if (n.enlace) router.push(n.enlace) }
</script>

<template>
  <div class="np-velo" @click.self="emit('cerrar')">
    <section class="np" role="dialog" aria-label="Notificaciones">
      <header class="np__cab">
        <h2>Notificaciones</h2>
        <button class="np__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
      </header>
      <ul v-if="notis.length" class="np__lista">
        <li v-for="n in notis" :key="n.id">
          <button type="button" class="np__item" :class="{ nueva: nuevas.has(n.id) }" @click="ir(n)">
            <span class="np__ic" :class="'np__ic--' + n.tipo"><Icono :nombre="ICONO[n.tipo] || 'campana'" :tam="17" /></span>
            <span class="np__t">
              <span class="np__txt"><b>{{ n.quien }}</b> {{ n.texto }}</span>
              <span v-if="n.detalle" class="np__det">«{{ n.detalle }}»</span>
              <small>{{ haceCuanto(n.fecha) }}</small>
            </span>
            <span v-if="nuevas.has(n.id)" class="np__punto" aria-label="Nueva"></span>
          </button>
        </li>
      </ul>
      <p v-else class="np__vacio">Aún no tienes notificaciones.</p>
      <p class="np__pie">Te avisamos siempre cuando avalan o responden tus opiniones. Para seguir a una persona o una página, entra a su menú <b>⋯</b> y elige «Activar notificaciones».</p>
    </section>
  </div>
</template>

<style scoped>
.np-velo { position: fixed; inset: 0; z-index: 140; background: rgba(8, 8, 17, .18); }
.np { position: absolute; top: calc(64px + env(safe-area-inset-top)); right: max(12px, calc((100vw - 1200px) / 2 + 12px)); width: min(380px, calc(100vw - 24px)); max-height: min(72dvh, 560px); display: flex; flex-direction: column; background: #fff; border: 1px solid var(--linea); border-radius: 16px; box-shadow: var(--sombra-lg); overflow: hidden; animation: aparecer .18s ease both; }
.np__cab { display: flex; align-items: center; justify-content: space-between; padding: 14px 14px 10px 18px; border-bottom: 1px solid var(--linea-suave); }
.np__cab h2 { font-size: 17px; font-weight: 800; }
.np__x { width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.np__lista { list-style: none; margin: 0; padding: 6px; overflow-y: auto; overscroll-behavior: contain; display: grid; gap: 2px; }
.np__item { width: 100%; display: flex; align-items: flex-start; gap: 12px; padding: 10px; border: 0; border-radius: 12px; background: none; font: inherit; text-align: left; cursor: pointer; color: var(--texto); }
.np__item:hover { background: var(--fondo); }
.np__item.nueva { background: var(--primario-50); }
.np__ic { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: #f1f1f4; color: #6b6b7d; }
.np__ic--aval { background: var(--primario-50); color: var(--primario); }
.np__item.nueva .np__ic { background: #fff; }
.np__t { flex: 1; min-width: 0; display: grid; gap: 2px; font-size: 14px; line-height: 1.4; }
.np__txt b { color: var(--tinta); font-weight: 700; }
.np__det { color: var(--suave); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.np__t small { color: var(--tenue); font-size: 12px; }
.np__punto { flex: none; width: 8px; height: 8px; margin-top: 6px; border-radius: 50%; background: var(--primario); }
.np__vacio { padding: 28px 18px; text-align: center; color: var(--suave); }
.np__pie { margin: 0; padding: 10px 18px 14px; border-top: 1px solid var(--linea-suave); font-size: 12px; line-height: 1.45; color: var(--suave); }
@media (max-width: 640px) { .np { top: calc(60px + env(safe-area-inset-top)); right: 12px; left: 12px; width: auto; } } /* dentro de la pantalla (QA BUG-16) */
</style>
