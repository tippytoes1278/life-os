import { useEffect, useRef, useState } from 'react'

// The phone's camera in a <video>. state: starting | on | off (refused, missing or in use)
export function useCamera(facing) {
  const video = useRef(null)
  const [state, setState] = useState('starting')
  const [wake, setWake]   = useState(0)

  useEffect(() => { // phones stop the camera when you leave the app; start it again on return
    const back = () => document.visibilityState === 'visible' && setWake((n) => n + 1)
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [])

  useEffect(() => {
    let stream = null, on = true
    setState('starting')
    const ask = navigator.mediaDevices?.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } } }) || Promise.reject(new Error('No camera'))
    ask.then((s) => {
      if (!on) return s.getTracks().forEach((t) => t.stop())
      stream = s; video.current.srcObject = s
      return video.current.play().then(() => on && setState('on'))
    }).catch(() => on && setState('off'))
    return () => { on = false; stream?.getTracks().forEach((t) => t.stop()) }
  }, [facing, wake])

  // The part of the picture you can see on screen, the right way round (never mirrored)
  function snap() {
    const v = video.current, box = v.getBoundingClientRect(), want = box.width / box.height
    const w = Math.min(v.videoWidth, v.videoHeight * want), h = w / want
    const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h)
    c.getContext('2d').drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, c.width, c.height)
    return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('The camera gave no picture.'))), 'image/jpeg', 0.92))
  }

  return { video, state, snap }
}

// A short beep, so you can hear the countdown from across the room
export function beeper() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  const ctx = Ctx && new Ctx()
  return {
    beep(high) {
      if (!ctx) return
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.frequency.value = high ? 1200 : 700; g.gain.value = 0.15
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (high ? 0.3 : 0.1))
    },
    close: () => ctx?.close(),
  }
}
