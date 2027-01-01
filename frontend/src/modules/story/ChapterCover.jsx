import Jack from '../../components/Jack'
import Icon from '../../components/Icon'

// Today's chapter and its mission. Locked until the morning check-in (or last night's on-time shutdown).
export default function ChapterCover({ chapter, unlocked, read, physique, onOpen, onUnlock }) {
  return (
    <section className="panel mt-3 overflow-hidden text-zinc-50">
      <button onClick={unlocked ? onOpen : onUnlock} className="relative block w-full h-[140px] overflow-hidden text-left bg-ink text-white dark:bg-[#0a110c]">
        <span className="absolute right-3 top-3 w-[170px] h-[170px] rounded-full bg-acc" aria-hidden="true" />
        <Jack face physique={physique} className="absolute right-5 bottom-0 w-[130px] h-[134px]" />
        <span className="absolute left-3.5 top-3 right-[168px]"><span className="block text-[12px] text-white/75">Episode {chapter.episode}</span><b className="block mt-0.5 text-[19px] leading-[1.1] font-black">{chapter.title}</b></span>
        <span className="absolute left-3.5 bottom-3 h-9 px-3.5 rounded-full bg-white text-ink flex items-center gap-1.5 font-bold"><Icon name={unlocked ? 'play' : 'lock'} className="w-4 h-4" weight={2.2} />{!unlocked ? 'Check in to unlock' : read ? 'Read again' : 'Read'}</span>
      </button>
      {chapter.mission && <p className="px-3.5 py-3"><b>Mission </b>{chapter.mission}</p>}
    </section>
  )
}
