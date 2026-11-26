<script setup>
// Páginas informativas del pie: «Nuestra misión», «Cómo funciona» y «Términos y condiciones», en un popup
import { computed, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { estado, politicasAceptadas, aceptarPoliticas, avisar } from '../store.js'

const props = defineProps({ tema: { type: String, required: true } })
const emit = defineEmits(['cerrar'])
// Términos: se aceptan aquí mismo (es la misma aceptación que la de las Políticas)
function aceptar() { aceptarPoliticas(); avisar('Gracias. Ya aceptaste las condiciones de Opinea') }

// Textos de David Cruz (tal cual)
const TEMAS = {
  mision: {
    titulo: 'Nuestra misión',
    bloques: [
      { t: '1. Ayudar es nuestro mayor propósito', p: 'En Opinea creemos que compartir nuestras experiencias nos permite ayudarnos de manera colectiva. Una opinión sincera puede alertar a otros sobre una mala experiencia, prevenir estafas o, por el contrario, destacar experiencias positivas y ayudar a las personas a tomar mejores decisiones.' },
      { t: '2. Opiniones libres y auténticas', p: 'Queremos construir un espacio seguro, transparente y útil, donde cada usuario pueda expresarse con libertad y autenticidad. Por eso, buscamos que las páginas no incluyan elementos que puedan influir en las opiniones, como perfiles de administradores, fotografías promocionales o datos de contacto de los negocios. Nuestro propósito es dar espacio a experiencias sinceras que ayuden a los demás.' }
    ]
  },
  como: {
    titulo: 'Cómo funciona',
    bloques: [
      { t: '1. Descubre y crea páginas', p: 'Opinea reúne y organiza las opiniones de sus usuarios y genera tendencias para mostrar las páginas con mayor participación. Si una página aún no existe, puedes crearla en unos segundos. Si hay páginas similares, la que reúna más opiniones tendrá mayor presencia en las tendencias.' },
      { t: '2. Cómo se contabilizan las opiniones', p: 'Una persona puede publicar varias opiniones y asignar distintas puntuaciones, pero para el conteo de popularidad aporta un solo punto por página. El promedio se calcula con todas sus puntuaciones registradas en esa página. Por ejemplo, si publica una opinión de 1 estrella y otra de 5, su promedio será 3 (6 dividido entre 2), pero su participación en el conteo seguirá representando un solo punto.' },
      { t: '3. Guarda y comparte', p: 'Los botones para opinar están diseñados para ser fáciles de encontrar. Puedes guardar opiniones relevantes para consultarlas de forma privada —solo tú podrás verlas— o compartir las que quieras que otros usuarios conozcan. Puedes crear páginas, visitar otras y compartir tus experiencias.' }
    ]
  },
  terminos: {
    titulo: 'Términos y condiciones',
    bloques: [
      { t: '1. Contenido prohibido', lista: [
        'Discriminación total o parcial, o expresiones discriminatorias.',
        'Comentarios sobre el cuerpo de otras personas con intención de denigrar, acosar o humillar.',
        'Opiniones exclusivamente promocionales, publicidad encubierta o spam.',
        'Provocar conflictos deliberadamente o utilizar la plataforma para atacar o acosar.'
      ] },
      { t: '2. Uso responsable', p: 'Las opiniones deben procurar contribuir a una comunidad respetuosa y de mutua ayuda. El objetivo es compartir experiencias honestas y facilitar mejores decisiones a quienes consultan la información.' },
      { t: '3. Aceptación', p: 'Al aceptar, confirmas que has leído estas condiciones y te comprometes a respetar las normas de convivencia de Opinea.' }
    ]
  }
}
const info = computed(() => TEMAS[props.tema])

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja inf" role="dialog" aria-modal="true" aria-labelledby="infTitulo">
      <div class="inf__cab">
        <div>
          <h2 id="infTitulo">{{ info.titulo }}</h2>
        </div>
        <button class="inf__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
      </div>

      <div class="inf__cuerpo">
        <article v-for="b in info.bloques" :key="b.t" class="inf__bloque">
          <h3>{{ b.t }}</h3>
          <ul v-if="b.lista"><li v-for="x in b.lista" :key="x">{{ x }}</li></ul>
          <p v-else>{{ b.p }}</p>
        </article>
      </div>

      <!-- Términos: aceptar (con perfil) o ya aceptadas; en lo demás, cerrar -->
      <p v-if="tema === 'terminos' && politicasAceptadas" class="inf__ok"><Icono nombre="check" :tam="17" /> Condiciones aceptadas</p>
      <button v-else-if="tema === 'terminos' && estado.usuario" class="btn btn-primario btn-bloque" @click="aceptar">Acepto las condiciones</button>
      <RouterLink v-else-if="tema === 'terminos'" to="/perfil" class="btn btn-primario btn-bloque" @click="emit('cerrar')">Crea tu perfil para aceptarlas</RouterLink>
      <button v-else class="btn btn-claro btn-bloque" @click="emit('cerrar')">Cerrar</button>
    </div>
  </div>
</template>

<style scoped>
.inf { max-width: 520px; display: grid; gap: 16px; grid-template-rows: auto 1fr auto; max-height: min(88dvh, 720px); }
.inf__cab { display: flex; align-items: flex-start; gap: 12px; }
.inf__cab > div { flex: 1; min-width: 0; }
.inf__cab h2 { font-size: 22px; font-weight: 800; color: var(--tinta); }
.inf__x { flex: none; width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); display: grid; place-items: center; cursor: pointer; }
.inf__cuerpo { overflow-y: auto; min-height: 0; display: grid; gap: 22px; align-content: start; padding-right: 4px; }
.inf__bloque h3 { font-size: 16px; font-weight: 700; color: var(--tinta); }
.inf__bloque p { font-size: 14.5px; line-height: 1.65; color: var(--texto); margin-top: 6px; }
.inf__bloque ul { margin: 8px 0 0; padding-left: 20px; display: grid; gap: 8px; font-size: 14.5px; line-height: 1.5; color: var(--texto); }
.inf__ok { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 13px; border-radius: 12px; background: #e6f5ea; color: #1e7a3c; font-weight: 700; font-size: 15px; }
</style>
