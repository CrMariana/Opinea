<script setup>
// Políticas de Opinea: se leen y se aceptan. Sin perfil creado, primero hay que registrarse.
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { estado, politicasAceptadas, aceptarPoliticas, POLITICAS_VERSION, avisar } from '../store.js'

const emit = defineEmits(['cerrar'])
const leido = ref(false)
const fechaAceptada = computed(() => new Date(estado.usuario?.politicas?.fecha || 0).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }))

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
        <span class="pol__ic"><Icono nombre="escudo" :tam="22" /></span>
        <div>
          <h2 id="polTitulo">Políticas de Opinea</h2>
          <small>Versión {{ POLITICAS_VERSION }}</small>
        </div>
        <button class="pol__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
      </div>

      <div class="pol__texto">
        <p>Opinea es un espacio para compartir experiencias reales sobre lugares y temas. Como todo espacio social, lo que se publica afecta a otras personas: por eso pedimos que opines con respeto y responsabilidad.</p>

        <h3>Lo que sí se puede publicar</h3>
        <ul>
          <li>Opiniones basadas en tu experiencia real, con críticas constructivas.</li>
          <li>Calificaciones honestas, aunque sean bajas.</li>
        </ul>

        <h3>Lo que no se permite</h3>
        <ul>
          <li>Insultos, amenazas, acoso o burlas.</li>
          <li>Discriminación por origen, raza, género, orientación sexual, religión o discapacidad.</li>
          <li>Comentarios sobre el cuerpo o la apariencia de una persona.</li>
          <li>Datos personales de terceros (teléfonos, direcciones, fotos sin permiso).</li>
          <li>Spam, publicidad, promociones o enlaces para vender algo.</li>
          <li>Contenido sexual, violento o ilegal.</li>
          <li>Información falsa a sabiendas, o opiniones pagadas por el propio negocio.</li>
        </ul>

        <h3>Reportes y moderación</h3>
        <p>Puedes reportar cualquier contenido desde el menú de tres puntos. Podemos ocultar o eliminar opiniones y comentarios que incumplan estas reglas, y suspender cuentas que lo hagan de forma repetida.</p>

        <h3>Tu perfil y tu privacidad</h3>
        <p>Tu nombre, foto y descripción son públicos. Tu ubicación se usa solo en tu dispositivo y nunca se publica. Puedes ocultar opiniones de tu perfil o cerrar comentarios y reacciones en cada una.</p>

        <h3>Tu responsabilidad</h3>
        <p>Eres responsable de lo que publicas. Al aceptar, confirmas que tus opiniones son tuyas, que son veraces y que respetas estas reglas.</p>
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
.pol__cab { display: flex; align-items: center; gap: 12px; }
.pol__cab h2 { font-size: 19px; font-weight: 800; }
.pol__cab small { color: var(--suave); font-size: 12.5px; }
.pol__ic { width: 44px; height: 44px; flex: none; border-radius: 12px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.pol__x { margin-left: auto; width: 34px; height: 34px; flex: none; border: 0; border-radius: 50%; background: var(--linea-suave); display: grid; place-items: center; cursor: pointer; }
.pol__texto { overflow-y: auto; min-height: 0; padding-right: 6px; font-size: 14.5px; color: var(--texto); line-height: 1.5; display: grid; gap: 8px; align-content: start; }
.pol__texto h3 { font-size: 15px; font-weight: 800; color: var(--tinta); margin-top: 8px; }
.pol__texto ul { margin: 0; padding-left: 20px; display: grid; gap: 4px; }
.pol__texto p { margin: 0; }
.pol__aviso { background: var(--primario-50); color: var(--primario-700); padding: 12px 14px; border-radius: 12px; font-size: 14px; font-weight: 600; }
.pol__ok { display: flex; align-items: center; gap: 8px; color: var(--tinta); font-weight: 600; }
.pol__ok svg { color: var(--primario); }
.pol__check { display: flex; align-items: flex-start; gap: 10px; font-size: 14.5px; color: var(--tinta); cursor: pointer; }
.pol__check input { margin-top: 3px; width: 18px; height: 18px; accent-color: var(--primario); }
</style>
