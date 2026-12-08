const express = require('express')
const { today, list, notification, subscribe } = require('../controllers/storyController')
const { publicKey } = require('../lib/push')

const router = express.Router()
router.get('/today',        today)
router.get('/chapters',     list)
router.get('/notification', notification)
router.get('/push-key',     (req, res) => res.json({ key: publicKey() }))
router.post('/subscribe',   subscribe)

module.exports = router
