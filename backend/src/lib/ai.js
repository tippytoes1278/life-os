const Anthropic = require('@anthropic-ai/sdk')

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// Strongest first. If a model isn't available on this key, or gives back no text, try the next.
// Set CLAUDE_MODEL in Vercel to force a specific one.
const MODELS = [
  process.env.CLAUDE_MODEL,
  'claude-sonnet-5-5',
  'claude-sonnet-4-5',
  'claude-haiku-4-5-20251001',
].filter(Boolean)

let working = null // remembered for the life of the function instance

// Replies can start with non-text blocks (e.g. thinking), so never assume content[0] is text
const textOf = (msg) => (msg?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim()

// Returns the reply's text. Throws only if every model fails.
async function generateText(params) {
  const candidates = working ? [working, ...MODELS.filter((m) => m !== working)] : MODELS
  let lastErr
  for (const model of candidates) {
    try {
      const msg  = await client.messages.create({ ...params, model })
      const text = textOf(msg)
      if (text) { working = model; return text }
      lastErr = new Error(`${model} returned no text (stop: ${msg.stop_reason})`)
      console.warn('[ai]', lastErr.message)
    } catch (err) {
      lastErr = err
      if (err.status && ![400, 404, 429, 500, 529].includes(err.status)) throw err
      console.warn(`[ai] ${model} failed (${err.status || err.message}), trying next`)
    }
  }
  throw lastErr
}

// Pulls the first {...} JSON object out of a reply
function jsonFrom(text) {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('AI reply had no JSON')
  return JSON.parse(match[0])
}

module.exports = { generateText, jsonFrom }
