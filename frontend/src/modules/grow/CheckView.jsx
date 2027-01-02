import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { localDateStr } from '../../lib/date'
import { savePhoto } from '../../lib/progressPhotos'
import { PROGRESS_SHOTS } from '../camera/poses'
import PoseStrip from '../camera/PoseStrip'
import PoseCamera from '../camera/PoseCamera'
import PhotoCompare from './PhotoCompare'
import CheckSheet from './CheckSheet'
import Learned from './Learned'
import Review from './Review'
import { useReview } from './useReview'
import { short } from './PathGraph'
import { loadGrow } from './useGrow'

const Row = ({ name, real, said, unit }) => <tr className="border-t border-line"><td className="py-1.5">{name}</td><td className="text-right">{real ? <><b>{real.toFixed(1)}</b> {unit}</> : '–'}</td><td className="text-right">{said ? `${said.toFixed(1)} ${unit}` : '–'}</td></tr>

// Once a week: three photos and the tape, next to what Jack expected
export default function CheckView({ g }) {
  const [photos, setPhotos] = useState([]), [shot, setShot] = useState(null), [tape, setTape] = useState(false), [error, setError] = useState(''), review = useReview()
  useEffect(() => { api('photos').then(setPhotos).catch(() => setError("Your photos couldn't load. Check your connection and open this again.")) }, [])
  const done = photos.filter((p) => localDateStr(new Date(p.logged_at)) === localDateStr()).map((p) => p.photo_type)
  const now = g.marks[g.marks.length - 1], isToday = now?.check_date === g.today, before = [...g.marks].reverse().find((m) => m.check_date < g.today)

  async function save(file, { id }) {
    const row = await savePhoto(file, id, g.now.w.toFixed(1))
    setPhotos((p) => [row, ...p])
    if (!isToday) api('body/check', { method: 'POST', body: {} }).then(loadGrow).catch(() => {}) // a photo alone still marks the week
  }
  return (
    <div className="mt-2">
      {error && <p role="alert" className="alert mb-2">{error}</p>}
      <PhotoCompare g={g} photos={photos} />
      <section className="panel mt-2 p-3.5 text-zinc-50">
        <p className="mb-2.5"><b className="block text-[15px]">{isToday ? 'This week is in' : now ? `Last check: ${short(now.check_date)}` : 'Your first weekly check'}</b><span className="text-zinc-400">Same day each week, same light and distance, before breakfast.</span></p>
        <PoseStrip shots={PROGRESS_SHOTS} done={done} onPick={setShot} />
        <button onClick={() => setTape(true)} className={`${isToday && now.waist_cm ? 'quiet !bg-card' : 'chunk chunk-acc'} mt-2.5 w-full h-12 rounded-[16px] text-[15px]`}>{isToday && now.waist_cm ? 'Change this week’s tape' : 'Add this week’s tape'}</button>
      </section>
      <Review v={review} />
      {now && (
        <section className="panel mt-2 px-3.5 py-2.5 text-zinc-50">
          <table className="w-full"><thead><tr className="text-[12px] text-zinc-400"><th className="pb-1 text-left font-normal">{short(now.check_date)}</th><th className="pb-1 text-right font-normal">Measured</th><th className="pb-1 text-right font-normal">Jack said</th></tr></thead>
            <tbody><Row name="Weight, 7-day average" real={now.kg} said={now.n ? now.said.w : null} unit="kg" /><Row name="Waist at the navel" real={now.waist_cm} said={now.n ? now.waistSaid : null} unit="cm" /></tbody></table>
          {!now.kg && <p className="pt-1 text-[12px] text-zinc-400">No weigh-in that week. Two or three mornings on the scale are enough.</p>}
        </section>
      )}
      {now && <Learned g={g} />}
      {shot && <PoseCamera shots={PROGRESS_SHOTS} first={shot} done={done} onSave={save} onClose={() => { setShot(null); review.refresh(true) }} />}
      {tape && <CheckSheet today={isToday ? now : null} last={before} onSaved={() => { setTape(false); loadGrow(); review.refresh() }} onClose={() => setTape(false)} />}
    </div>
  )
}
