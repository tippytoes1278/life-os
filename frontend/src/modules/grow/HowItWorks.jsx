import Icon from '../../components/Icon'
import { potential } from './model'

const Link = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-acc underline underline-offset-2">{children}</a>

// The rules behind Jack's body, in plain words, and how sure each one is
export default function HowItWorks({ g }) {
  return (
    <details className="group panel mt-2 px-3.5 text-zinc-50">
      <summary className="h-12 flex items-center font-bold"><span className="flex-1">How Jack works this out</span><Icon name="right" className="w-4 h-4 text-zinc-400 transition-transform group-open:rotate-90" /></summary>
      <ul className="pb-3.5 pl-4 list-disc space-y-1.5 text-zinc-300">
        <li>Your scale sets his weight, as an average of the days around it. Training sets how much of that is muscle. The rest is fat.</li>
        <li>Full training, food, protein and sleep are worth about {Math.round(potential(g.now.lean, g.level))} g of lean mass a week. That is a cautious rate.</li>
        <li>Days you didn’t log count as half, so a gap never wipes anything out.</li>
        <li>He started at about {Math.round(g.from.bf)}% body fat, which is an estimate. A measured number in the weekly check moves him to fit.</li>
        <li>Gaining slowly is on purpose: in an <Link href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10620361/">8-week study</Link>, faster weight gain mostly added fat.</li>
        <li>A phone photo can be off by <Link href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9243018">about 2 points of body fat</Link>, so he shows a range.</li>
        <li>The sleep effect, the pump and the centimetres are estimates. Your tape and photos correct them.</li>
      </ul>
    </details>
  )
}
