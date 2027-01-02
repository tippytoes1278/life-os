const express = require('express')
const { list, recent, create, remove, scanPhoto } = require('../controllers/dietController')
const { getWater, setWater } = require('../controllers/waterController')
const { listFoods, saveFood } = require('../controllers/foodsController')

const router = express.Router()
router.get('/',             list)
router.get('/recent',       recent)
router.get('/water',        getWater)
router.put('/water',        setWater)
router.get('/foods',        listFoods)
router.post('/foods',       saveFood)
router.post('/',            create)
router.delete('/:id',       remove)
router.post('/scan-photo',  scanPhoto)

module.exports = router
