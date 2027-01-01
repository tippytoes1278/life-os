// Entry point — mounts React app into #root
import React from 'react'
import ReactDOM from 'react-dom/client'
import PlanGate from './components/PlanGate'
import PasscodeGate from './modules/lock/PasscodeGate'
import { keepUpdated } from './lib/update'
import './index.css'

keepUpdated()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PasscodeGate><PlanGate /></PasscodeGate>
  </React.StrictMode>
)
