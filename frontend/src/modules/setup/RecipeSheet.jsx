import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import Sheet from '../../components/Sheet'
import { Check, Label } from './parts'
import { scale } from './amounts'

// How to cook a meal from the plan, for one to six people. `ready`: a recipe Jack already sent.
export default function RecipeSheet({ meal, draft, ready, swap, onClose }) {
  const [name, setName] = useState(meal), [r, setR] = useState(ready || null), [error, setError] = useState('')
  const [people, setPeople] = useState(1), [done, setDone] = useState([])
  const load = () => { setError(''); setDone([]); api(`setup/recipe?meal=${encodeURIComponent(name)}${draft ? '&draft=1' : ''}`).then(setR).catch((e) => setError(e.status === 404 ? e.message : 'The recipe couldn’t load. Check your connection and try again.')) }
  useEffect(() => { if (!(ready && name === meal)) { setR(null); load() } }, [name]) // eslint-disable-line react-hooks/exhaustive-deps
  const btn = 'tap w-11 h-11 rounded-[14px] bg-card text-[20px] font-black'
  return (
    <Sheet title={name} sub={r ? `${r.minutes} minutes` : undefined} onClose={onClose}>
      {error && <><p role="alert" className="alert">{error}</p><button onClick={load} className="quiet mt-2 w-full h-12 rounded-[14px]">Try again</button></>}
      {!r && !error && <div className="panel h-64 grid place-items-center animate-pulse"><p className="text-zinc-400">Jack is writing it down…</p></div>}
      {r && (
        <>
          <div className="panel px-3.5 text-zinc-50">
            <div className="h-[56px] flex items-center gap-2"><span className="flex-1 text-[14px] font-bold">Cooking for</span>
              <button aria-label="Fewer people" disabled={people < 2} onClick={() => setPeople(people - 1)} className={btn}>−</button><span aria-live="polite" className="w-[70px] text-center"><b className="num text-[17px]">{people}</b> {people > 1 ? 'people' : 'person'}</span><button aria-label="More people" disabled={people > 5} onClick={() => setPeople(people + 1)} className={btn}>+</button></div>
            <ul>{r.items.map(([n, x]) => <li key={n} className="min-h-[40px] py-1.5 flex items-center gap-3 border-t border-line"><span className="flex-1">{n}</span><b>{scale(x, people)}</b></li>)}</ul>
          </div>
          <Label>Method</Label>
          <div className="panel px-3.5">{r.steps.map((t, i) => <Check key={i} on={done.includes(i)} onTap={() => setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i])}>{t}</Check>)}</div>
        </>
      )}
      {swap && <button onClick={() => setName(name === meal ? swap.name : meal)} className="quiet mt-2.5 w-full min-h-[46px] px-4 py-2 rounded-[14px]">See {(name === meal ? swap.name : meal).toLowerCase()}</button>}
    </Sheet>
  )
}
