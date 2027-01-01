import Jack from '../../components/Jack'
import Workshop from '../../components/Workshop'

// Cover of today's chapter. Locked until the morning check-in (or last night's on-time shutdown).
export default function ChapterCover({ chapter, unlocked, read, physique, onOpen, onUnlock }) {
  return (
    <button onClick={unlocked ? onOpen : onUnlock} className="tap relative block mt-3.5 w-full h-[340px] rounded-[30px] overflow-hidden bg-dusk text-left text-white">
      <span className="absolute -right-[30px] top-[34px] w-[210px] h-[210px] rounded-full bg-sun" />
      <Workshop className="h-[190px]" />
      <span className="absolute -right-1.5 -bottom-1 w-[220px] h-[220px]"><Jack physique={physique} /></span>
      <span className="absolute left-5 top-5 right-[110px]">
        <span className="block text-[15px] font-bold">Episode {chapter.episode}</span>
        <span className={`block mt-1 leading-none font-black tracking-tight ${chapter.title.length > 22 ? 'text-[30px]' : 'text-[38px]'}`}>{chapter.title}</span>
      </span>
      <span className="absolute left-4 bottom-[18px] h-[50px] px-5 rounded-full bg-white text-ink flex items-center gap-2.5 text-base font-black">
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#E0186C" aria-hidden="true">{unlocked ? <path d="M5 3l16 9-16 9Z" /> : <path d="M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10Zm3 0h6V7a3 3 0 0 0-6 0Z" />}</svg>
        {!unlocked ? 'Check in to unlock' : read ? 'Read it again' : 'Tap through it'}
      </span>
    </button>
  )
}
