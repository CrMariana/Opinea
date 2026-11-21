// Si la opinión no termina en signo de puntuación, le ponemos el punto final
const FIN = /[.!?…)"”»:;]$/
export function conPunto(t) {
  const s = (t || '').trim()
  if (!s) return s
  return FIN.test(s) ? s : s + '.'
}
