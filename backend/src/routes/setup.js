const express = require('express')
const c = require('../controllers/setupController')

const router = express.Router()
router.get('/', c.state)
router.post('/check', c.check)
router.post('/draft', c.draft)
router.post('/approve', c.approve)
router.post('/ok', c.said)
router.post('/undo', c.undo)
router.get('/recipe', c.recipe)
router.get('/area', c.area)
router.put('/area', c.tickArea)

module.exports = router
