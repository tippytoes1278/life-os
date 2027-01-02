const express = require('express')
const { status, list, photo, render, choose, useTurn } = require('../controllers/avatarController')

const router = express.Router()
router.get('/status',  status)  // key, model, photo, which renders are missing
router.get('/',        list)    // renders with signed URLs
router.post('/photo',  photo)   // Day 1 photo (base64)
router.post('/render', render)  // one render per call: { kind: 'master' } { kind: 'style', style } { kind: 'turn', side } or { kind: 'body', muscle, fat }
router.post('/style',  choose)  // keep the 'real' or the 'cartoon' picture
router.post('/turn',   useTurn) // start using the drawn back, left and right

module.exports = router
