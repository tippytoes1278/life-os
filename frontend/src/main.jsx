// Entry point — mounts React app into #root
import React from 'react'
import ReactDOM from 'react-dom/client'
import PlanGate from './components/PlanGate'
import AccountGate from './modules/account/AccountGate'
import { keepUpdated } from './lib/update'
import './index.css'

keepUpdated()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AccountGate><PlanGate /></AccountGate>
  </React.StrictMode>
)
