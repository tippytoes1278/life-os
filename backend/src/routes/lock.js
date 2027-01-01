const express = require('express')
const { ready, status, create, open } = require('../lib/lock')

const router = express.Router()
router.use(ready)
router.get('/',      status)  // { set, open }
router.post('/',     create)  // first time: choose the passcode
router.post('/open', open)    // enter it on a new device

module.exports = router
