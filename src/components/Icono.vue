<script setup>
// Íconos de trazo (estilo lineal), sin dependencias externas
defineProps({ nombre: { type: String, required: true }, tam: { type: [Number, String], default: 20 }, relleno: Boolean, grosor: { type: [Number, String], default: 1.9 } })
const P = {
  buscar: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.35-4.35',
  inicio: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  brujula: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
  estrella: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z',
  mas: 'M12 5v14M5 12h14',
  usuario: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  cama: 'M3 18V7M3 14h18v4M21 18v-6a3 3 0 0 0-3-3h-7v5M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  cubiertos: 'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 0-3.5 2.5-3.5 6s1.5 4 3.5 4',
  cafe: 'M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2',
  copa: 'M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8 21h8',
  salud: 'M12 21s-7-4.5-9-9.5C1.5 7 4.5 3.5 8 4.5c1.7.5 3 2 4 3.5 1-1.5 2.3-3 4-3.5 3.5-1 6.5 2.5 5 7-2 5-9 9.5-9 9.5zM12 10v5M9.5 12.5h5',
  tijera: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.1 7.9 20 20M8.1 16.1 20 4',
  pesa: 'M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11',
  libro: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
  bolsa: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  montana: 'M3 20l6-11 4 7 3-5 5 9zM9 9l1.5-2.5L12 9',
  huella: 'M12 21c-3 0-5-1.8-5-4s2.2-4 5-4 5 1.8 5 4-2 4-5 4zM6 11a1.8 2.2 0 1 0 0-.1M18 11a1.8 2.2 0 1 0 0-.1M9.5 7a1.8 2.3 0 1 0 0-.1M14.5 7a1.8 2.3 0 1 0 0-.1',
  llave: 'M14.7 6.3a4 4 0 0 0 5 5l-9.4 9.4a2 2 0 0 1-2.8-2.8l9.4-9.4M7.5 16.5l0 0',
  bus: 'M5 17V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v11M5 11h14M5 17h14M7 17v3M17 17v3M8 14h.01M16 14h.01',
  ubicacion: 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  corazon: 'M12 20s-7.5-4.5-9-9.5C1.8 6.5 5 3.5 8.5 4.5 10 5 11 6.2 12 7.5c1-1.3 2-2.5 3.5-3C19 3.5 22.2 6.5 21 10.5c-1.5 5-9 9.5-9 9.5z',
  compartir: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  verificado: 'M12 2.5l2.4 1.8 3 .1 1 2.8 2.3 1.9-.9 2.9.9 2.9-2.3 1.9-1 2.8-3 .1L12 21.5l-2.4-1.8-3-.1-1-2.8-2.3-1.9.9-2.9-.9-2.9 2.3-1.9 1-2.8 3-.1zM8.5 12l2.5 2.5 4.5-5',
  der: 'M9 5l7 7-7 7', izq: 'M15 5l-7 7 7 7',
  cerrar: 'M6 6l12 12M18 6L6 18',
  filtro: 'M4 6h16M7 12h10M10 18h4',
  lista: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  cuadricula: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  descargar: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  camara: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  telefono: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  chat: 'M4 5h16v11H9l-5 4z',
  pulgar: 'M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 3 1.7V9h5a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 20H7',
  campana: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  ordenar: 'M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3',
  tendencia: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  escudo: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  objetivo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 1v4M12 19v4M1 12h4M19 12h4',
  tienda: 'M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5',
  rayo: 'M13 2 4 14h7l-1 8 9-12h-7z',
  sol: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  plato: 'M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 5v14M22 5v14',
  pelicula: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4',
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  balon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5l3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v4.5M15.5 10l4.6-1.6M14.2 14l2.8 4.3M9.8 14 7 18.3M8.5 10 3.9 8.4',
  puntos: 'M5 12h.01M12 12h.01M19 12h.01'
}
</script>

<template>
  <svg :width="tam" :height="tam" viewBox="0 0 24 24" :fill="relleno ? 'currentColor' : 'none'" stroke="currentColor"
    :stroke-width="nombre === 'puntos' ? 3.2 : grosor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path :d="P[nombre] || P.estrella" />
  </svg>
</template>
