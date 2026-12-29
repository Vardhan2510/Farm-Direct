const { Router } = require('express');
const orderController = require('../controllers/orderController');
const { optionalAuthenticate, authenticate } = require('../middleware/authMiddleware');

const router = Router();

router.get('/', optionalAuthenticate, (req, res, next) => orderController.getOrders(req, res, next));
router.get('/:id', optionalAuthenticate, (req, res, next) => orderController.getOrderById(req, res, next));
router.post('/', optionalAuthenticate, (req, res, next) => orderController.createOrder(req, res, next));
router.patch('/:id/status', optionalAuthenticate, (req, res, next) => orderController.updateStatus(req, res, next));
router.put('/:id/status', optionalAuthenticate, (req, res, next) => orderController.updateStatus(req, res, next));

module.exports = router;
