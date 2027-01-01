import { OUTLINES } from './poses'

// The line to stand inside. `mirrored` matches the selfie camera; the back camera shows the other way round.
export default function PoseOutline({ shot, mirrored = true, stroke = 2.5, className = '' }) {
  const o = OUTLINES[shot.outline]
  return (
    <svg viewBox={`0 0 300 ${o.h}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      className={className} style={{ transform: !!shot.flip === mirrored ? 'scaleX(-1)' : undefined }}>
      <path d={o.main} />
      {o.detail && <path d={o.detail} opacity=".65" />}
    </svg>
  )
}
