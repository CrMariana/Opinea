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
