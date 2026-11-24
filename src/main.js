import { createApp } from 'vue'
import { registerSW } from 'virtual:pwa-register'
import App from './App.vue'
import router from './router.js'
import './assets/estilos.css'

createApp(App).use(router).mount('#app')

// Teclado del celular: los popups se acomodan al área visible (encima del teclado, con aire)
// --vv-alto / --vv-arriba = alto y posición de lo que realmente se ve; «con-teclado» cuando el teclado está abierto
const vv = window.visualViewport
if (vv) {
  const raiz = document.documentElement
  const ajustar = () => {
    raiz.style.setProperty('--vv-alto', vv.height + 'px')
    raiz.style.setProperty('--vv-arriba', vv.offsetTop + 'px')
    raiz.classList.toggle('con-teclado', window.innerHeight - vv.height > 120)
  }
  vv.addEventListener('resize', ajustar)
  vv.addEventListener('scroll', ajustar)
  // En iPhone el teclado se anima: volvemos a medir cuando termina de abrirse o cerrarse
  const luego = () => { ajustar(); setTimeout(ajustar, 150); setTimeout(ajustar, 400) }
  window.addEventListener('focusin', luego)
  window.addEventListener('focusout', luego)
  ajustar()
}

// La app instalada en el celular guarda una copia para funcionar sin internet.
// Para que vea los cambios apenas se publican, buscamos una versión nueva cada vez que se abre
// (o vuelve del segundo plano) y cada hora; si hay una, se instala y la página se recarga sola.
registerSW({
  immediate: true,
  onRegisteredSW(_url, registro) {
    if (!registro) return
    const revisar = () => { if (navigator.onLine) registro.update().catch(() => {}) }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') revisar() })
    setInterval(revisar, 60 * 60 * 1000)
  }
})
