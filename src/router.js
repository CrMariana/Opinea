import { createRouter, createWebHistory } from 'vue-router'
import { abrirCalificar } from './store.js'

const routes = [
  { path: '/', name: 'inicio', component: () => import('./views/Inicio.vue') },
  { path: '/buscar', name: 'buscar', component: () => import('./views/Buscar.vue') },
  { path: '/categorias', name: 'categorias', component: () => import('./views/Categorias.vue') },
  { path: '/negocio/:id', name: 'negocio', component: () => import('./views/Negocio.vue'), props: true },
  // /calificar no es una página: abre el popup (ver beforeEach)
  { path: '/calificar/:id?', name: 'calificar', component: () => import('./views/Inicio.vue') },
  { path: '/perfil', name: 'perfil', component: () => import('./views/Perfil.vue') },
  // Perfil público de otra persona (por ahora se identifica por su nombre)
  { path: '/persona/:nombre', name: 'persona', component: () => import('./views/Persona.vue'), props: true },
  // Interna: tarjetas 1080×1080 para anuncios en carrusel de Meta
  { path: '/anuncios', name: 'anuncios', component: () => import('./views/Anuncios.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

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
