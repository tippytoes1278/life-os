const express = require('express')
const { jack, today, list, notification, subscribe } = require('../controllers/storyController')
const { chat } = require('../controllers/chatController')
const { publicKey } = require('../lib/push')

const router = express.Router()
router.get('/today',        today)
router.get('/jack',         jack)
router.get('/chapters',     list)
router.get('/notification', notification)
router.get('/push-key',     (req, res) => res.json({ key: publicKey() }))
router.post('/subscribe',   subscribe)
router.post('/chat',        chat)

module.exports = router
