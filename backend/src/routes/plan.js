const express = require('express')
const { getPlan } = require('../lib/plan')

const router = express.Router()

// The story background stays on the server: no screen needs it
router.get('/', async (req, res) => {
  try { const { story, ...plan } = await getPlan(); res.json(plan) } catch (e) { res.status(500).json({ error: e.message }) }
})

module.exports = router
