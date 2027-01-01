import Jack from '../../components/Jack'

export default function JackLine({ text, drop, onDrop }) {
  return (
    <div className="mt-3 flex items-center gap-2.5">
      <span className="w-9 h-9 shrink-0 rounded-full overflow-hidden bg-[#DCE5CC]"><Jack face /></span>
      <div className="flex-1 rounded-[18px] rounded-bl-[5px] bg-tint px-3.5 py-2.5 text-[13px] leading-snug text-zinc-50">
        <p aria-live="polite">{text}</p>
        {drop && <button onClick={onDrop} className="tap mt-2 h-10 px-4 rounded-full bg-acc text-ink text-[13px] font-extrabold">Drop {drop} kg</button>}
      </div>
    </div>
  )
}
