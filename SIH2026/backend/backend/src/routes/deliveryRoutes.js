const { Router } = require('express');
const deliveryController = require('../controllers/deliveryController');

const router = Router();

router.post('/calculate', (req, res, next) => deliveryController.calculateDelivery(req, res, next));
router.get('/factory', (req, res, next) => deliveryController.getFactoryInfo(req, res, next));

module.exports = router;
