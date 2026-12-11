const express = require('express')
const { status, list, photo, render } = require('../controllers/avatarController')

const router = express.Router()
router.get('/status',  status)  // key, model, photo, which renders are missing
router.get('/',        list)    // renders with signed URLs
router.post('/photo',  photo)   // Day 1 photo (base64)
router.post('/render', render)  // one render per call: { kind: 'master' } or { kind: 'body', muscle, fat }

module.exports = router
