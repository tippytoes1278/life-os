import { useState, useEffect } from 'react'
import Story from './pages/Story'
import Today from './pages/Today'
import FitnessLog from './pages/FitnessLog'
import Diet from './pages/Diet'
import You from './pages/You'
import Dock, { TABS } from './components/Dock'
import GetToKnow from './modules/get-to-know/GetToKnow'
import Setup from './modules/setup/Setup'
import { getPlan } from './lib/plan'
import { loadProfile, useProfile } from './lib/profile'
import { loadSchedule } from './lib/schedule'
import { localDateStr } from './lib/date'

const LEGACY = { checkin: 'today', habits: 'today', fitness: 'train', diet: 'fuel', progress: 'you', review: 'you', jack: 'story' }

function initialTab() {
  const t = new URLSearchParams(window.location.search).get('tab')
  return TABS.some((x) => x.id === t) ? t : LEGACY[t] || 'today'
}

const LATER = 'get_to_know_later' // "Not now" hides the questions until tomorrow

export default function App() {
  const [tab, setTab]     = useState(initialTab)
  const [focus, setFocus] = useState(null)
  const profile = useProfile()
  const [later, setLater] = useState(() => localStorage.getItem(LATER) === localDateStr())
  useEffect(() => { loadProfile(); loadSchedule() }, [])
  const notNow = () => { localStorage.setItem(LATER, localDateStr()); setLater(true) }
  // 'today:evening' opens Today with the evening check-in, 'story:chapter' opens today's chapter
  const go = (target) => {
    const [t, f] = target.split(':')
    setFocus(f || null); setTab(LEGACY[t] || t); window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-screen pb-24">
      <main key={tab} className="animate-page-in">
        {tab === 'story' && <Story onNavigate={go} focus={focus} />}
        {tab === 'today' && <Today onNavigate={go} focus={focus} />}
        {tab === 'train' && <FitnessLog />}
        {tab === 'fuel'  && <Diet />}
        {tab === 'you'   && <You />}
      </main>
      <Dock tab={tab} onChange={go} />
      {/* Someone without a plan is set up by Jack; someone who has one only answers the eight questions */}
      {profile && !profile.completed && !later && (getPlan().meals.length ? <GetToKnow initial={profile.answers} onClose={notNow} /> : <Setup onClose={notNow} />)}
    </div>
  )
}
