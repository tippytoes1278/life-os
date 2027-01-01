const express = require('express')
const { next, list, create, saveWorkout, recentSets, remove, allHistory, exerciseHistory } = require('../controllers/fitnessController')

const router = express.Router()
router.get('/history',               allHistory)       // all exercises in one shot
router.get('/history/:exerciseName', exerciseHistory)  // single exercise
router.get('/next', next)
router.get('/',  list)
router.post('/', create)
router.get('/sets',     recentSets)
router.post('/workout', saveWorkout)
router.delete('/:id',   remove)

module.exports = router
