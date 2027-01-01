import { forwardRef } from 'react'
import { useLook } from '../hooks/useJack'
import { useCutout } from '../lib/cutout'

// Jack everywhere in the app: the picture made from the Day 1 photo when there is one, the built-in 3D man until then.
// `face` is head and shoulders, for circles and small boxes. Otherwise it is the whole body, standing on the bottom edge.
const Jack = forwardRef(function Jack({ physique, face, className = 'w-full h-full', style, label, onLoad }, ref) {
  const mine = useCutout(useLook(physique)?.url)
  const src = mine || (face ? '/jack/bust.webp' : '/jack/body.webp')
  const fit = face ? (mine ? 'object-cover object-top' : 'object-cover') : 'object-contain object-bottom'
  return <img ref={ref} src={src} alt={label || ''} onLoad={onLoad} style={style} draggable="false" className={`${className} ${fit}`} />
})
export default Jack
