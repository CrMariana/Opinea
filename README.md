# Opinea — app web instalable (Vue 3 + Vite + PWA)

## Ver en local
```bash
npm install      # solo la primera vez
npm run dev
```
- Computadora: http://localhost:5173
- Celular (misma red Wi-Fi): la dirección "Network" que muestra la consola, p. ej. http://192.168.1.74:5173

## Instalar como app
- Android / Chrome / Edge: botón **Instalar** (aviso inferior o tarjeta "Lleva Opinea en tu celular").
- iPhone: Safari → Compartir → **Agregar a inicio**.
- La instalación completa y la geolocalización requieren **https** (o localhost). Para probarlas desde el celular, publica el build (`npm run build`, carpeta `dist/`) en Netlify, Vercel o Cloudflare Pages.

## Estructura
- `src/data/categorias.js` — 13 rubros con subcategorías y palabras clave (aquí se agregan sinónimos para la búsqueda).
- `src/lib/buscar.js` — buscador por intención: "hotel" → todo Hospedaje; entiende ciudad ("hotel cusco"), características ("con piscina") y errores de tipeo ("otel").
- `src/store.js` — estado y persistencia. Hoy guarda en el navegador (localStorage); reemplazar estas funciones por un backend (Supabase/Firebase) para que las opiniones sean compartidas.
- `src/views/` — Inicio, Buscar (filtros, paginación, vista grid/lista), Negocio, Calificar (3 pasos), Rubros, Perfil.

## Datos
Los negocios son **ficticios** (demo). Las fotos vienen de Unsplash.

## Cambios pedidos por el CEO (nov. 2026)
- **Inicio:** botón **Calificar** en la portada, mensaje del concepto ("Tu opinión ayuda a otros") y, en vez de categorías sugeridas, solo **Tendencias** del momento (`src/data/tendencias.js`).
- **Calificar** igual de simple que Califika: "¿Qué quieres calificar?" → buscar; si no existe, **Crear «…»** lo crea por defecto (rubro y ciudad se deducen de lo escrito). Sin barra de pasos.
- **Opiniones largas:** hasta 280 caracteres se ven completas, hasta 600 con **Ver más** y las más largas en un **popup**. Máximo 1000 caracteres (`src/store.js`).
- **Tarjetas para compartir** (botón de imagen en cada opinión) y página interna **`/anuncios`** con 6 tarjetas de 1080 × 1080 para el carrusel de Meta (`src/lib/tarjeta.js`).
