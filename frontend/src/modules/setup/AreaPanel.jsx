import { Bars } from '../../components/Charts'
import { Check } from './parts'

// Today's three steps in your own area, a point each
export default function AreaPanel({ area, letters }) {
  const week = area.week.length ? [...area.week.slice(0, -1).map((d) => d.done.length), area.done.length] : []
  return (
    <>
      {week.length > 0 && <Bars values={week} hi={3} h={40} labels={letters} today color="#FF4A1C" />}
      {area.error && <p role="alert" className="alert mt-2">{area.error}</p>}
      <div className="mt-2">{area.acts.map((t, i) => <Check key={t} on={area.done.includes(i)} onTap={() => area.toggle(i)}>{t}</Check>)}</div>
    </>
  )
}
