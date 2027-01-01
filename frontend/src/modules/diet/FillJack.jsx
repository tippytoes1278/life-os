import Jack from '../../components/Jack'

// Jack is grey until you eat. Protein fills him with colour from the feet up. No goal: he is simply in colour.
export default function FillJack({ protein, goal, empty }) {
  const f = goal ? Math.min(1, protein / goal) : 1, line = `${(1 - f) * 100}%`
  return (
    <div role="img" aria-label={`${Math.round(protein)}${goal ? ` of ${goal}` : ''} g protein`} className="relative shrink-0 h-[452px] w-[166px] slim:w-[148px] -ml-3.5">
      <Jack className="absolute inset-0 w-full h-full grayscale brightness-[1.9] contrast-[.45] opacity-50 dark:brightness-[.9] dark:contrast-[.7] dark:opacity-40" />
      <div className="absolute inset-0 transition-[clip-path] duration-700 ease-[cubic-bezier(.3,.8,.2,1)]" style={{ clipPath: `inset(${line} -20% 0 -20%)` }}><Jack className="w-full h-full" /></div>
      {!empty && goal > 0 && (
        <span className="absolute left-1.5 -right-1 border-t-2 border-acc transition-[top] duration-700 ease-[cubic-bezier(.3,.8,.2,1)]" style={{ top: line }}>
          <b className={`num !text-ink absolute right-0 ${f > 0.94 ? 'top-1' : '-top-[26px]'} rounded-[10px] bg-acc px-1.5 text-[16px]`}>{Math.round(protein)} g</b>
        </span>
      )}
    </div>
  )
}
