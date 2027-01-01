// Entry point — mounts React app into #root
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import PasscodeGate from './modules/lock/PasscodeGate'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PasscodeGate><App /></PasscodeGate>
  </React.StrictMode>
)
