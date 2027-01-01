import Full from './Full'
import Jack from './Jack'
import Workshop from './Workshop'

const COLORS = ['#FFC53D', '#3DE0A6', '#fff', '#FF8FB8', '#7FA0FF', '#FF7A45']
const BITS = Array.from({ length: 34 }, (_, i) => {
  const b = (i * 53) % 100
  return { left: `${(i * 97) % 100}%`, top: `${b < 22 ? b * 0.22 : 24 + b * 0.42}%`, width: 7 + (i % 3) * 3, height: i % 4 ? 16 : 10, borderRadius: i % 4 ? 3 : '50%',
    background: COLORS[i % 6], transform: `rotate(${(i * 47) % 180}deg)`, animation: `fall 700ms cubic-bezier(.2,.8,.2,1) ${(i % 9) * 60}ms both` }
})

const SKY = {
  morning: 'linear-gradient(180deg,#7B22D9,#D9166F 45%,#FF6A3D)',
  evening: 'linear-gradient(180deg,#1B0C4A,#4A1C9C 50%,#A3179B)',
  train:   'linear-gradient(180deg,#2448D8,#5B33F0 45%,#A928D8)',
}

// The finish line of every big action. `children` sits between the words and Jack.
export default function Celebration({ kind, title, text, button, onDone, second, onSecond, children }) {
  return (
    <Full label={title} bg={SKY[kind]} className="flex flex-col" onEscape={onDone}>
      {BITS.map((b, i) => <span key={i} className="absolute" style={b} aria-hidden="true" />)}
      <div className="relative z-10 px-6 text-center" style={{ paddingTop: 'calc(60px + env(safe-area-inset-top))' }}>
        <h2 className="text-[46px] leading-none font-black">{title}</h2>
        <p className="mt-3.5 mx-auto max-w-[300px] text-lg leading-snug font-bold">{text}</p>
      </div>
      {children && <div className="relative z-10 px-5 pt-6">{children}</div>}
      <div className="relative flex-1 min-h-[300px] short:min-h-[230px]">
        <span className="absolute left-1/2 bottom-[40px] w-[310px] h-[310px] short:w-[210px] short:h-[210px] -translate-x-1/2 rounded-full bg-[#FFD45C]" />
        <Workshop className="h-[190px] short:h-[130px]" />
        <div className="absolute left-1/2 bottom-0 w-[300px] h-[300px] -ml-[150px] short:w-[210px] short:h-[210px] short:-ml-[105px] animate-cheer"><Jack /></div>
      </div>
      <div className="sticky bottom-0 z-10 bg-[#5B1469] px-5 pt-5" style={{ paddingBottom: 'calc(26px + env(safe-area-inset-bottom))' }}>
        <button onClick={onDone} className="chunk chunk-white w-full h-16 rounded-3xl text-[19px]">{button}</button>
        {second && <button onClick={onSecond} className="tap mt-3 w-full h-11 text-base font-bold text-white">{second}</button>}
      </div>
    </Full>
  )
}
