// Íconos de Lucide (https://lucide.dev, licencia ISC) para que quien crea una página elija su ícono.
// La librería completa se carga solo al abrir el selector. El ícono elegido se guarda como un único
// trazo SVG («d»), así se dibuja igual en la app (Icono.vue) y en la imagen para compartir (canvas).

let cache = null
export const cargarLucide = () => (cache ||= import('lucide').then(m => m.icons))

const n = v => +v || 0
// Convierte cada figura de Lucide (path, circle, rect, line…) en comandos de trazo
function figuraATrazo([tag, a]) {
  switch (tag) {
    case 'path': return a.d
    case 'line': return `M${n(a.x1)} ${n(a.y1)}L${n(a.x2)} ${n(a.y2)}`
    case 'polyline':
    case 'polygon': {
      const p = String(a.points).trim().split(/[\s,]+/).map(Number)
      let d = `M${p[0]} ${p[1]}`
      for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`
      return tag === 'polygon' ? d + 'z' : d
    }
    case 'circle': {
      const cx = n(a.cx), cy = n(a.cy), r = n(a.r)
      return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
    }
    case 'ellipse': {
      const cx = n(a.cx), cy = n(a.cy), rx = n(a.rx), ry = n(a.ry)
      return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`
    }
    case 'rect': {
      const x = n(a.x), y = n(a.y), w = n(a.width), h = n(a.height)
      const r = Math.min(n(a.rx ?? a.ry), w / 2, h / 2)
      if (!r) return `M${x} ${y}h${w}v${h}h${-w}z`
      return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
    }
    default: return ''
  }
}
// Ícono de Lucide → un solo trazo (las figuras van una tras otra)
export function trazoLucide(icono) {
  const hijos = Array.isArray(icono?.[2]) ? icono[2] : icono
  return (hijos || []).map(figuraATrazo).filter(Boolean).join('')
}

// Búsqueda en español: palabras comunes → nombres en inglés de Lucide
export const ES_EN = {
  libro: 'book', libros: 'book', lectura: 'book', serie: 'tv', series: 'tv', tele: 'tv', television: 'tv', pelicula: 'film', cine: 'clapperboard',
  musica: 'music', cancion: 'music', microfono: 'mic', podcast: 'podcast', radio: 'radio', juego: 'gamepad', videojuego: 'gamepad',
  comida: 'utensils', restaurante: 'utensils', plato: 'utensils', pizza: 'pizza', hamburguesa: 'sandwich', pescado: 'fish', ceviche: 'fish',
  pollo: 'drumstick', carne: 'beef', cafe: 'coffee', postre: 'cake', torta: 'cake', helado: 'ice-cream', pan: 'croissant', bebida: 'cup',
  cerveza: 'beer', vino: 'wine', trago: 'martini', bar: 'martini', hotel: 'hotel', cama: 'bed', casa: 'house', hogar: 'house', edificio: 'building',
  tienda: 'store', compras: 'shopping', carrito: 'shopping-cart', ropa: 'shirt', zapato: 'footprints', celular: 'smartphone', telefono: 'phone',
  computadora: 'laptop', tecnologia: 'cpu', salud: 'heart-pulse', hospital: 'hospital', medico: 'stethoscope', doctor: 'stethoscope',
  farmacia: 'pill', pastilla: 'pill', dentista: 'smile', diente: 'smile', ojo: 'eye', lentes: 'glasses', belleza: 'sparkles', spa: 'flower',
  peluqueria: 'scissors', tijera: 'scissors', gimnasio: 'dumbbell', deporte: 'trophy', futbol: 'volleyball', pelota: 'volleyball', yoga: 'flower',
  colegio: 'school', escuela: 'school', universidad: 'graduation-cap', curso: 'graduation-cap', educacion: 'graduation-cap', idioma: 'languages',
  auto: 'car', carro: 'car', taxi: 'car-taxi', bus: 'bus', avion: 'plane', viaje: 'plane', maleta: 'luggage', mapa: 'map', montana: 'mountain',
  playa: 'palmtree', arbol: 'tree', planta: 'leaf', mascota: 'paw-print', perro: 'dog', gato: 'cat', veterinaria: 'paw-print', banco: 'landmark',
  dinero: 'banknote', abogado: 'scale', ley: 'scale', documento: 'file-text', herramienta: 'wrench', taller: 'wrench', martillo: 'hammer',
  luz: 'lightbulb', electricista: 'zap', agua: 'droplet', gasfitero: 'droplet', lavanderia: 'washing-machine', camion: 'truck', gasolina: 'fuel',
  persona: 'user', personas: 'users', estrella: 'star', corazon: 'heart', chat: 'message-circle', camara: 'camera', foto: 'camera',
  panaderia: 'croissant', barberia: 'scissors', discoteca: 'disc', karaoke: 'mic', hostal: 'hotel', chifa: 'soup', sopa: 'soup',
  menu: 'utensils', bodega: 'store', mercado: 'store', supermercado: 'shopping-cart', notaria: 'stamp', imprenta: 'printer', municipalidad: 'landmark',
  comisaria: 'shield', grifo: 'fuel', llanta: 'circle-dot', cancha: 'goal', piscina: 'waves', nido: 'baby', autor: 'pen-tool', politico: 'landmark',
  arte: 'palette', pintura: 'palette', iglesia: 'church', policia: 'shield', fuego: 'flame', bebe: 'baby', regalo: 'gift', fiesta: 'party-popper'
}
// «BookOpen» → «book-open»
export const aGuiones = s => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase()
