<script setup>
// Políticas de Opinea: se leen y se aceptan. Sin perfil creado, primero hay que registrarse.
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { estado, politicasAceptadas, aceptarPoliticas, POLITICAS_VERSION, avisar } from '../store.js'

const emit = defineEmits(['cerrar'])
const leido = ref(false)
const fechaAceptada = computed(() => new Date(estado.usuario?.politicas?.fecha || 0).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }))

// Cada regla es una tarjeta numerada. «alerta» resalta la que tiene sanción
const REGLAS = [
  { titulo: 'Opina desde tu experiencia', texto: 'Comparte lo que viviste, con críticas constructivas y honestas, aunque sean bajas.' },
  { titulo: 'Respeta a las personas', texto: 'Nada de insultos, amenazas, acoso ni burlas. No comentes el cuerpo ni la apariencia de nadie.' },
  { titulo: 'No compartas datos de terceros', texto: 'Sin teléfonos, direcciones ni fotos de otras personas sin su permiso.' },
  { titulo: 'Nada de publicidad', texto: 'Sin spam, promociones ni enlaces para vender. Tampoco opiniones pagadas por el propio negocio.' },
  { titulo: 'Discriminación: prohibida', texto: 'Está totalmente prohibida por origen, raza, género, orientación sexual, religión o discapacidad. Su incumplimiento puede implicar el bloqueo de la cuenta.', alerta: true },
  { titulo: 'Reportes y moderación', texto: 'Puedes reportar cualquier contenido desde los tres puntos. Podemos ocultar o eliminar lo que incumpla estas reglas.' },
  { titulo: 'Tu privacidad', texto: 'Tu nombre, foto y descripción son públicos. Tu ubicación se usa solo en tu dispositivo y nunca se publica.' },
  { titulo: 'Tu responsabilidad', texto: 'Eres responsable de lo que publicas. Al aceptar, confirmas que tus opiniones son tuyas y veraces.' }
]

function aceptar() {
  aceptarPoliticas()
  avisar('Gracias. Ya aceptaste las políticas de Opinea')
  emit('cerrar')
}

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja pol" role="dialog" aria-modal="true" aria-labelledby="polTitulo">
      <div class="pol__cab">
        <div>
          <h2 id="polTitulo">Políticas de Opinea</h2>
          <p>Queremos opiniones útiles, honestas y respetuosas. Versión {{ POLITICAS_VERSION }}.</p>
        </div>
        <button class="pol__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
      </div>

      <div class="pol__lista">
        <article v-for="(r, i) in REGLAS" :key="r.titulo" class="pol__regla" :class="{ 'pol__regla--alerta': r.alerta }">
          <h3>{{ i + 1 }}. {{ r.titulo }}</h3>
          <p>{{ r.texto }}</p>
        </article>
      </div>

      <!-- Sin perfil: primero hay que registrarse -->
      <template v-if="!estado.usuario">
        <p class="pol__aviso">Para aceptar las políticas primero crea tu perfil. Así firmamos tus opiniones.</p>
        <RouterLink to="/perfil" class="btn btn-primario btn-bloque" @click="emit('cerrar')">Crear mi perfil</RouterLink>
      </template>

      <!-- Ya aceptadas -->
      <template v-else-if="politicasAceptadas">
        <p class="pol__ok"><Icono nombre="check" :tam="18" /> Ya aceptaste esta versión el {{ fechaAceptada }}.</p>
        <button class="btn btn-claro btn-bloque" @click="emit('cerrar')">Cerrar</button>
      </template>

      <!-- Logueada, sin aceptar -->
      <template v-else>
        <label class="pol__check">
          <input v-model="leido" type="checkbox" />
          <span>Leí las políticas y acepto cumplirlas.</span>
        </label>
        <button class="btn btn-primario btn-bloque" :disabled="!leido" @click="aceptar">Aceptar</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.pol { max-width: 520px; display: grid; gap: 14px; grid-template-rows: auto 1fr auto; max-height: min(88dvh, 720px); }
.pol__cab { display: flex; align-items: flex-start; gap: 12px; }
.pol__cab > div { flex: 1; min-width: 0; }
.pol__cab h2 { font-size: 22px; font-weight: 800; color: var(--tinta); }
.pol__cab p { color: var(--suave); font-size: 14px; margin-top: 4px; line-height: 1.4; }
.pol__x { flex: none; width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); display: grid; place-items: center; cursor: pointer; }
.pol__lista { overflow-y: auto; min-height: 0; display: grid; gap: 10px; align-content: start; padding-right: 4px; }
.pol__regla { padding: 14px 16px; border: 1px solid var(--linea); border-radius: 14px; background: var(--fondo); }
.pol__regla h3 { font-size: 15.5px; font-weight: 700; color: var(--tinta); }
.pol__regla p { margin-top: 4px; color: var(--suave); font-size: 14px; line-height: 1.45; }
.pol__regla--alerta { background: #fff6f6; border-color: #f3c7c7; }
.pol__regla--alerta h3 { color: #b42318; }
.pol__aviso { background: var(--primario-50); color: var(--primario-700); padding: 12px 14px; border-radius: 12px; font-size: 14px; font-weight: 600; }
.pol__ok { display: flex; align-items: center; gap: 8px; color: var(--tinta); font-weight: 600; }
.pol__ok svg { color: var(--primario); }
.pol__check { display: flex; align-items: flex-start; gap: 10px; font-size: 14.5px; color: var(--tinta); cursor: pointer; }
.pol__check input { margin-top: 3px; width: 18px; height: 18px; accent-color: var(--primario); }
</style>
