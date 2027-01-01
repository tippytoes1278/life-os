const express = require('express')
const c = require('../controllers/accountController')

const router = express.Router()
// Without the server's own key nobody can be checked, so stay shut
router.use((req, res, next) => (process.env.SUPABASE_SERVICE_ROLE_KEY ? next() : res.status(503).json({ error: 'The server is missing its database key.' })))
router.get('/',             c.status)   // who is signed in on this device
router.post('/claim',       c.claim)    // once: turns the passcode and all logs so far into the first account
router.post('/sign-in',     c.signIn)
router.post('/sign-out',    c.signOut)
router.get('/invite/:code', c.invite)   // what a link is for
router.post('/join',        c.join)     // use a link: new account, or new password
router.get('/people',       c.people)   // owner only
router.post('/links',       c.makeLink) // owner only

module.exports = router
