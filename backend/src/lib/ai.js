const Anthropic = require('@anthropic-ai/sdk')

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// Strongest first. If a model isn't available on this API key (404), fall back to the next.
// Set CLAUDE_MODEL in Vercel to force a specific one.
const MODELS = [
  process.env.CLAUDE_MODEL,
  'claude-sonnet-5-5',
  'claude-sonnet-4-5',
  'claude-haiku-4-5-20251001',
].filter(Boolean)

let working = null // remembered for the life of the function instance

async function createMessage(params) {
  const candidates = working ? [working, ...MODELS.filter((m) => m !== working)] : MODELS
  let lastErr
  for (const model of candidates) {
    try {
      const msg = await client.messages.create({ ...params, model })
      working = model
      return msg
    } catch (err) {
      lastErr = err
      if (err.status !== 404 && err.status !== 400) throw err
      console.warn(`[ai] ${model} unavailable (${err.status}), trying next`)
    }
  }
  throw lastErr
}

module.exports = { createMessage }
