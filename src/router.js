import { createRouter, createWebHistory } from 'vue-router'
import { abrirCalificar, aUsuario } from './store.js'

const routes = [
  { path: '/', name: 'inicio', component: () => import('./views/Inicio.vue') },
  { path: '/buscar', name: 'buscar', component: () => import('./views/Buscar.vue') },
  { path: '/categorias', name: 'categorias', component: () => import('./views/Categorias.vue') },
  { path: '/negocio/:id', name: 'negocio', component: () => import('./views/Negocio.vue'), props: true },
  // /calificar no es una página: abre el popup (ver beforeEach)
  { path: '/calificar/:id?', name: 'calificar', component: () => import('./views/Inicio.vue') },
  { path: '/perfil', name: 'perfil', component: () => import('./views/Perfil.vue') },
  // Perfil público de una persona por su @usuario: opinea.app/@davidcruz
  { path: '/@:usuario', name: 'persona', component: () => import('./views/Persona.vue'), props: true },
  // Enlaces antiguos por nombre (/persona/David%20Cruz) → /@davidcruz
  { path: '/persona/:nombre', redirect: to => `/@${aUsuario(to.params.nombre)}` },
  // Interna: tarjetas 1080×1080 para anuncios en carrusel de Meta
  { path: '/anuncios', name: 'anuncios', component: () => import('./views/Anuncios.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

// El servidor convierte /@usuario en /%40usuario: lo devolvemos a /@usuario antes de crear el router
// (que lee la dirección al crearse), para que reconozca la ruta y se vea bien en la barra
if (location.pathname.startsWith('/%40')) history.replaceState(history.state, '', '/@' + location.pathname.slice(4) + location.search + location.hash)

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved || { top: 0 }
})

// Todos los enlaces a /calificar abren el popup sin salir de la página actual.
// Si se entra directo a /calificar (atajo de la app instalada), se abre sobre el inicio.
router.beforeEach((to, from) => {
  if (to.name !== 'calificar') return true
  abrirCalificar(to.params.id, to.query.nuevo)
  return from.matched.length ? false : '/'
})

export default router
