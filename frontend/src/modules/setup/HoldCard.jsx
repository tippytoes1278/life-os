// A part of the plan that waits for a doctor's or a parent's yes
export default function HoldCard({ title, text, asks, yes, busy, onYes }) {
  return (
    <section className="panel p-4 text-[14px] leading-snug text-zinc-50">
      <h2 className="text-[17px] font-black">{title}</h2><p className="mt-1.5">{text}</p>
      {asks.length > 0 && <><b className="block mt-3.5 mb-1">Ask them this</b><ul>{asks.map((t) => <li key={t} className="py-2.5 border-t border-line">{t}</li>)}</ul></>}
      {yes && <button onClick={onYes} disabled={busy} className="chunk chunk-deep mt-2 w-full h-12 rounded-[14px] text-[15px]">{yes}</button>}
    </section>
  )
}
