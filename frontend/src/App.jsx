import { useState } from 'react'
import Story from './pages/Story'
import Today from './pages/Today'
import FitnessLog from './pages/FitnessLog'
import Diet from './pages/Diet'
import You from './pages/You'
import Dock, { TABS } from './components/Dock'

const LEGACY = { checkin: 'today', habits: 'today', fitness: 'train', diet: 'fuel', progress: 'you', review: 'you' }

function initialTab() {
  const t = new URLSearchParams(window.location.search).get('tab')
  return TABS.some((x) => x.id === t) ? t : LEGACY[t] || 'story'
}

export default function App() {
  const [tab, setTab] = useState(initialTab)
  const go = (t) => { setTab(LEGACY[t] || t); window.scrollTo({ top: 0 }) }

  return (
    <div className="min-h-screen pb-28">
      <main key={tab} className="animate-page-in">
        {tab === 'story' && <Story onNavigate={go} />}
        {tab === 'today' && <Today onNavigate={go} />}
        {tab === 'train' && <FitnessLog />}
        {tab === 'fuel'  && <Diet />}
        {tab === 'you'   && <You />}
      </main>
      <Dock tab={tab} onChange={go} />
    </div>
  )
}
