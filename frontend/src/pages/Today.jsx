import DailyCheckin from './DailyCheckin'
import HabitTracker from './HabitTracker'

// Everything you do once a day, in one scroll: check-ins first, habits underneath.
export default function Today({ onNavigate }) {
  return (
    <>
      <DailyCheckin onNavigate={onNavigate} />
      <div className="max-w-md mx-auto px-4"><div className="h-px bg-white/5" /></div>
      <HabitTracker />
    </>
  )
}
