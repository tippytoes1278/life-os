// Every measured difference next to its own error. Inside the grey zone it may be no change at all.
const SAY = { clear: 'Real', maybe: 'Maybe', small: 'Too small to trust', same: 'No change' }
const TONE = { clear: 'bg-deep text-white', maybe: 'bg-card text-zinc-50', small: 'text-zinc-400', same: 'text-zinc-400' }
const signed = (n, d = 1) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(d)}`
const Tag = ({ v, say = SAY[v] }) => <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${TONE[v]}`}>{say}</span>

function Zone({ diff, need }) {
  const at = 50 + Math.max(-1, Math.min(1, diff / (need * 2.5))) * 47
  return (
    <span className="relative block h-[10px] mt-1.5 rounded-full bg-card" aria-hidden="true">
      <span className="absolute inset-y-0 rounded-full bg-zinc-600/50" style={{ left: '31.2%', right: '31.2%' }} />
      <span className="absolute top-1/2 w-3 h-3 -m-1.5 rounded-full border-2 border-tint bg-acc" style={{ left: `${at}%` }} />
    </span>
  )
}

const Line = ({ name, m, unit }) => (
  <li className="border-t border-line py-2 first:border-0">
    <div className="flex items-center gap-2"><b className="flex-1">{name}</b><span className="num text-[15px]">{signed(m.diff)} {unit}</span><Tag v={m.verdict} /></div>
    <Zone diff={m.diff} need={m.need} />
    <p className="mt-1 text-[12px] text-zinc-400">{m.before != null && `${m.before} to ${m.now} ${unit}. `}Real from {m.need} {unit}.</p>
  </li>
)

const pace = (p, unit) => p && `${signed(p.perWeek, 2)} ${unit} a week, give or take ${p.need.toFixed(2)}${p.verdict === 'clear' ? '' : ' (not certain yet)'}`
const PART = { up: { size: 'bigger', lean: 'leaner' }, down: { size: 'smaller', lean: 'softer' } }
const partSays = (p) => [PART[p.size]?.size, PART[p.lean]?.lean].filter(Boolean).join(', ')
const LIFT = { none: 'No lifts logged in the last two weeks.', lighter: 'Lighter weeks on purpose, so your lifts aren’t judged.', first: 'None of these lifts were logged last time, so there is nothing to compare yet.' }

export default function Changes({ f }) {
  const t = f.tape, rows = [['Weight', f.weight, 'kg'], ['Waist', t.waist_cm, 'cm'], ['Arm', t.arm_cm, 'cm'], ['Chest', t.chest_cm, 'cm'], ['Thigh', t.thigh_cm, 'cm'], ['Lifts', f.lifts.state === 'judged' ? f.lifts : null, '%']].filter(([, m]) => m?.verdict)
  const moved = f.photos.parts.filter((p) => ['clear', 'maybe'].includes(p.verdict)), rest = f.photos.parts.filter((p) => !moved.includes(p))
  const paces = [['Weight', pace(f.weight.pace, 'kg')], ['Waist', pace(t.waist_cm?.pace, 'cm')]].filter(([, p]) => p)
  return (
    <>
      {rows.length > 0 && <ul aria-label="Measured changes">{rows.map(([name, m, unit]) => <Line key={name} name={name} m={m} unit={unit} />)}</ul>}
      {f.weight.odd && <p className="border-t border-line py-2 text-zinc-400 first:border-0">{f.weight.odd === 'now' ? 'This week’s' : 'The earlier'} weigh-ins don’t fit together, so weight isn’t compared.</p>}
      {f.weight.few && <p className="border-t border-line py-2 text-zinc-400">Too few weigh-ins on one side to be sure about weight.</p>}
      {f.lifts.state !== 'judged' && <p className="border-t border-line py-2 text-zinc-400">{LIFT[f.lifts.state]}</p>}
      {f.together && <p className="border-t border-line py-2">{f.together}</p>}
      {paces.map(([name, p]) => <p key={name} className="border-t border-line py-2"><b>{name} trend:</b> {p}</p>)}
      {f.photos.parts.length > 0 && (
        <div className="border-t border-line py-2">
          <b>In the photos</b>
          {moved.map((p) => <p key={p.part} className="mt-1.5 flex items-start gap-2"><span className="flex-1"><b className="capitalize">{p.part}</b> {partSays(p)}{p.why && <span className="block text-[12px] text-zinc-400">{p.why}</span>}</span><Tag v={p.verdict} say={p.verdict === 'clear' ? 'Seen twice' : 'Maybe'} /></p>)}
          {rest.length > 0 && <p className="mt-1.5 text-zinc-400">No change Jack can trust: {rest.map((p) => p.part).join(', ')}.</p>}
          {f.photos.poor.length > 0 && <p className="mt-1.5 text-[12px] text-zinc-400">The {f.photos.poor.join(' and ')} differed between the two sets, so the photos count for less.</p>}
        </div>
      )}
    </>
  )
}
