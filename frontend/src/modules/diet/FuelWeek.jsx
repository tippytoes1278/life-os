import { weekDays } from '../../lib/date'

// This week at a glance: a green dot for every day you logged food
export default function FuelWeek({ loggedDays }) {
  return (
    <div className="mt-3 grid grid-cols-7 gap-1.5">
      {weekDays().map((d) => {
        const logged = loggedDays.has(d.key)
        return (
          <div key={d.key} role="img" aria-label={`${d.date.toLocaleDateString('en-IN', { weekday: 'long' })}: ${logged ? 'food logged' : d.future ? 'still to come' : 'nothing logged'}`}
            className={`rounded-[18px] py-2 text-center ${d.today ? 'bg-pink text-white' : 'bg-tint text-zinc-50'}`}>
            <span className="block text-[13px] font-bold">{d.letter}</span><span className="block text-lg leading-tight font-black">{d.n}</span>
            <span className={`block w-2 h-2 mx-auto mt-1 rounded-full ${logged ? 'bg-lifestyle' : d.today ? 'bg-white/40' : 'bg-zinc-700'}`} />
          </div>
        )
      })}
    </div>
  )
}
