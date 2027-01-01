const express = require('express')
const { getPlan, forScreen } = require('../lib/plan')

const router = express.Router()

router.get('/', async (req, res) => {
  try { res.json(forScreen(await getPlan({ fresh: true }))) } catch (e) { res.status(500).json({ error: e.message }) }
})

module.exports = router
