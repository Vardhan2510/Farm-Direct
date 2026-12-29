const { Router } = require('express');
const farmerController = require('../controllers/farmerController');
const { authenticate } = require('../middleware/authMiddleware');

const router = Router();

router.get('/', (req, res, next) => farmerController.getFarmers(req, res, next));
router.get('/:id', (req, res, next) => farmerController.getFarmerById(req, res, next));
router.post('/', authenticate, (req, res, next) => farmerController.createFarmer(req, res, next));
router.put('/:id', authenticate, (req, res, next) => farmerController.updateFarmer(req, res, next));
router.patch('/:id', authenticate, (req, res, next) => farmerController.updateFarmer(req, res, next));

module.exports = router;
