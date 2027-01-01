import SupersetFocus from './SupersetFocus'
import FeelPicker from './FeelPicker'
import BottomBar from './BottomBar'
import RestDock from './RestDock'
import { unlink } from './supersets'
import { isDone } from './useSession'

// Linked exercises, round by round, with one rest after each round
export default function GuidedSuperset({ s, group, lastSession, history, onward, nextLabel }) {
  const items = group.indices.map((index) => ({ ex: s.exercises[index], index }))
  const all = items.every(({ ex }) => isDone(ex)), resting = !!s.rest && s.left > 0
  return (
    <>
      <SupersetFocus letter={group.letter} group={items} lastSession={lastSession} exerciseHistory={history}
        onChange={(i, ex) => s.patch(i, ex)} onSetDone={() => s.startRest(75)} onUnlink={() => s.setExercises(unlink(s.exercises, group.letter))} />
      {items.filter(({ ex }) => ex.sets.some((x) => x.done)).map(({ ex, index }) => <FeelPicker key={ex.name} name={ex.name} value={ex.feel} onPick={(feel) => s.patch(index, { feel })} />)}
      {resting ? <RestDock left={s.left} len={s.rest.len} next={all ? nextLabel.replace('Next:', 'Then') : 'Then the next round'} skip={all ? 'Next' : 'Skip'}
        onMore={() => s.setRest({ end: s.rest.end + 30000, len: Math.max(s.rest.len, s.left + 30) })} onSkip={() => (all ? onward() : s.setRest(null))} />
        : <BottomBar color={all ? 'sun' : 'blue'} disabled={!all} onClick={onward}>{all ? nextLabel : 'Tick each set as you go'}</BottomBar>}
    </>
  )
}
