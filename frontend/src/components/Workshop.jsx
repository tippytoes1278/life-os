// The workshop skyline behind Jack, lights on
export default function Workshop({ className = '' }) {
  return (
    <svg viewBox="0 0 390 120" preserveAspectRatio="none" className={`absolute left-0 bottom-0 w-full ${className}`} aria-hidden="true">
      <path d="M0 120V60l44-24v24l44-24v24l44-24v24l44-24v24h60V14h22v46h36V36l40-20v32h56v72Z" fill="#5B1469" />
      <path d="M18 76h14v12H18zM62 76h14v12H62zM106 76h14v12h-14zM150 76h14v12h-14zM276 66h14v12h-14zM304 66h14v12h-14zM346 70h14v12h-14z" fill="#FFC53D" />
    </svg>
  )
}
