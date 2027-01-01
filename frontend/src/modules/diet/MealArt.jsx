// The little drawing on each meal card
export default function MealArt({ art: { kind, a, b, d }, className = '' }) {
  return (
    <svg viewBox="0 0 158 128" className={className} aria-hidden="true">
      {kind === 'plate' && (
        <g><ellipse cx="82" cy="72" rx="56" ry="50" fill="#00000026" /><circle cx="79" cy="64" r="51" fill="#fff" /><circle cx="79" cy="64" r="40" fill="#F4E9EE" />
          <path d="M46 60c0-16 14-28 32-28v30Z" fill={a} /><path d="M82 32c18 2 31 15 31 32H82Z" fill={b} /><path d="M47 68h66c-2 16-15 29-33 29S49 84 47 68Z" fill={d} /></g>
      )}
      {kind === 'bowl' && (
        <g><path d="M22 60h114c0 32-22 54-57 54S22 92 22 60Z" fill="#fff" /><path d="M100 110c22-8 36-26 36-50h-16c0 22-6 38-20 50Z" fill="#E8DDE6" />
          <ellipse cx="79" cy="60" rx="57" ry="17" fill={a} /><circle cx="56" cy="54" r="9" fill={b} /><circle cx="74" cy="48" r="9" fill={b} /><circle cx="92" cy="56" r="9" fill={b} />
          <rect x="98" y="40" width="20" height="15" rx="3" fill={d} transform="rotate(18 108 47)" /></g>
      )}
      {kind === 'cup' && (
        <g><path d="M34 30h50l-6 78H40Z" fill="#fff" /><path d="M36.5 52h45L78 104H40.5Z" fill={a} /><path d="M94 58h38v34c0 10-6 16-14 16h-10c-8 0-14-6-14-16Z" fill={d} />
          <path d="M132 66c14 0 14 22 0 22" stroke={d} strokeWidth="6" fill="none" /><ellipse cx="113" cy="59" rx="19" ry="5" fill={b} /></g>
      )}
    </svg>
  )
}
