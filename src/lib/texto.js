// Si la opinión no termina en signo de puntuación, le ponemos el punto final
const FIN = /[.!?…)"”»:;]$/
export function conPunto(t) {
  const s = (t || '').trim()
  if (!s) return s
  return FIN.test(s) ? s : s + '.'
}

// Palabras de la puntuación ("Regular", "Bueno"…) que antes se guardaban como texto si no se escribía nada.
// No son una opinión escrita: no se muestran.
const ETIQUETAS = ['muy malo', 'malo', 'regular', 'bueno', '¡excelente!', 'excelente', 'lo odio', 'no me gusta', 'normal', 'me gusta', '¡me encanta!', 'me encanta']
export function textoReal(t) {
  const s = (t || '').trim()
  return ETIQUETAS.includes(s.replace(/\.$/, '').toLowerCase()) ? '' : s
}
