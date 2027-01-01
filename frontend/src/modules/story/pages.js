// Splits a chapter into tap-through pages: short enough to read big, broken at sentence ends.
const MAX = 150

export function chapterPages(chapter) {
  const pages = []
  for (const para of (chapter.body || '').split(/\n+/).map((p) => p.trim()).filter(Boolean)) {
    let page = ''
    for (const s of para.match(/[^.!?…]+[.!?…]*["”’')]*\s*/g) || [para]) {
      if (page && (page + s).trim().length > MAX) { pages.push(page.trim()); page = '' }
      page += s
    }
    if (page.trim()) pages.push(page.trim())
  }
  // A leftover of a few words reads better with its neighbour
  const out = []
  for (const p of pages) {
    const prev = out[out.length - 1]
    if (prev && (p.length < 45 || prev.length < 45) && prev.length + p.length <= MAX + 30) out[out.length - 1] = `${prev} ${p}`
    else out.push(p)
  }
  return chapter.mission ? [...out.map((text) => ({ text })), { text: chapter.mission, mission: true }] : out.map((text) => ({ text }))
}
