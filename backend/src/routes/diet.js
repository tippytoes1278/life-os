const express = require('express')
const { list, recent, create, remove, scanPhoto } = require('../controllers/dietController')
const { getWater, setWater } = require('../controllers/waterController')

const router = express.Router()
router.get('/',             list)
router.get('/recent',       recent)
router.get('/water',        getWater)
router.put('/water',        setWater)
router.post('/',            create)
router.delete('/:id',       remove)
router.post('/scan-photo',  scanPhoto)

module.exports = router
