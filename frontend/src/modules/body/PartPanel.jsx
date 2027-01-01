import Icon from '../../components/Icon'
import { Bars, Spark } from '../../components/Charts'
import Habits from '../habit-tracker/Habits'
import AreaPanel from '../setup/AreaPanel'
import { quiet } from '../../lib/plan'
import { PARTS } from './parts'
import { liftsFor, proteinByDay } from './model'

const ACC = '#FF4A1C'
const Line = ({ name, children }) => <div className="min-h-[36px] py-1 flex items-center gap-2.5 border-t border-line text-zinc-50"><span className="flex-1 min-w-0">{name}</span>{children}</div>
const Go = ({ onClick, children }) => <button onClick={onClick} className="chunk chunk-acc mt-2.5 w-full h-11 rounded-2xl text-[14px]">{children}</button>

function Mind({ notes, letters, onCheckin }) {
  const today = notes[6]
  return (
    <>
      <Bars values={notes.map((d) => d.mood)} hi={5} h={48} labels={letters} today color={ACC} />
      <div className="mt-2"><Line name="Energy"><span className="w-28"><Bars values={notes.map((d) => d.energy)} hi={5} h={16} /></span><b className="w-8 text-right">{today.energy ? `${today.energy}/5` : '–'}</b></Line></div>
      {today.mood ? <button onClick={() => onCheckin('morning')} className="tap h-10 font-bold text-acc">See this morning</button> : <Go onClick={() => onCheckin('morning')}>Morning check-in</Go>}
    </>
  )
}

function Lights({ notes, letters, onCheckin }) {
  const nights = notes.filter((d) => d.closed), hour = (d) => { const x = new Date(d.lightsAt); return x.getHours() + x.getMinutes() / 60 }
  return (
    <>
      <Bars values={notes.map((d) => (d.closed ? Math.max(0.3, 24 - hour(d)) : 0))} hi={3.2} h={48} labels={letters} today color={ACC} />
      <div className="mt-2">
        <Line name={`On time, last ${nights.length || 7} logged nights`}><b>{nights.filter((d) => d.onTime).length} of {nights.length}</b></Line>
        <Line name="Tonight, phone down by"><b>9:45 pm</b></Line>
      </div>
      {notes[6].closed ? <button onClick={() => onCheckin('evening')} className="tap h-10 font-bold text-acc">See tonight</button> : <Go onClick={() => onCheckin('evening')}>Evening check-in</Go>}
    </>
  )
}

function Moves({ notes, letters, onCheckin }) {
  const today = notes[6]
  return (
    <>
      <Bars values={notes.map((d) => d.did.length)} hi={3} h={40} labels={letters} today color={ACC} />
      <ul className="mt-2">{today.set.map((t) => { const ok = today.did.includes(t); return <li key={t}><Line name={t}><span className={`tick ${ok ? 'on' : ''}`}><Icon name="check" className="w-3 h-3" weight={3.5} label={ok ? 'Done' : undefined} /></span></Line></li> })}</ul>
      {!today.set.length && !today.closed && <Go onClick={() => onCheckin('morning')}>Set your three</Go>}
      {today.set.length > 0 && !today.closed && <Go onClick={() => onCheckin('evening')}>Tick them off tonight</Go>}
    </>
  )
}

function Fuel({ fuel, letters, onNavigate }) {
  const t = fuel.targets
  return (
    <>
      {!quiet() && <Bars values={proteinByDay(fuel.recent, fuel.totals.protein)} hi={t.protein} h={40} labels={letters} today color={ACC} />}
      <div className="mt-2">
        {fuel.planned.filter((m) => m.plan).map((m) => {
          const had = fuel.had(m).length > 0
          return (
            <button key={m.meal_name} aria-pressed={had} disabled={fuel.busy} onClick={() => fuel.toggle(m)} className="w-full min-h-[40px] py-1 flex items-center gap-2.5 border-t border-line text-left text-zinc-50">
              <span className="tick"><Icon name="check" className="w-3 h-3" weight={3.5} /></span><span className="flex-1 min-w-0 truncate">{m.meal_name}</span>{!quiet() && <b>{Math.round(m.protein_g)} g</b>}
            </button>
          )
        })}
      </div>
      <button onClick={() => onNavigate('fuel')} className="tap h-10 font-bold text-acc">Snap or search something else</button>
    </>
  )
}

function Muscle({ id, sets, history, letters, onNavigate }) {
  const lifts = liftsFor(id, history).slice(0, 3)
  return (
    <>
      <Bars values={sets[id]} h={48} labels={letters} today color={ACC} />
      <div className="mt-2">
        {lifts.map((x) => <Line key={x.name} name={x.name}><span className="w-16"><Spark values={x.trend} h={20} /></span><b className="w-14 text-right">{x.trend[x.trend.length - 1]} kg</b></Line>)}
        {!lifts.length && <p className="py-2 border-t border-line text-zinc-400">No weights logged here yet.</p>}
      </div>
      <Go onClick={() => onNavigate('train')}>Open Train</Go>
    </>
  )
}

const VIEWS = { mind: Mind, lights: Lights, moves: (p) => (p.area ? <AreaPanel {...p} /> : <Moves {...p} />), fuel: Fuel, habits: ({ habits }) => <Habits h={habits} /> }

// The white card that slides up once the camera has reached a part of Jack
export default function PartPanel({ part, pin, onClose, ...rest }) {
  const View = VIEWS[part] || Muscle
  return (
    <div key={part} role="region" aria-label={PARTS[part].label} className="absolute inset-x-2.5 bottom-1 z-[4] max-h-[66%] overflow-y-auto rounded-[22px] bg-tint px-3.5 pb-3 animate-sheet-up">
      <header className="sticky top-0 z-[1] bg-tint pt-2.5 pb-2 flex items-center gap-2 text-zinc-50">
        <h2 className="flex-1 min-w-0 truncate text-xl font-black">{PARTS[part].label}</h2><p><b className="num text-[21px]">{pin.value}</b>{pin.unit}</p>
        <button onClick={onClose} aria-label="Back to Jack" className="tap w-9 h-9 rounded-full bg-zinc-950 grid place-items-center"><Icon name="close" className="w-4 h-4" weight={2} /></button>
      </header>
      <View id={part} letters={rest.notes.map((d) => d.letter)} {...rest} />
    </div>
  )
}
