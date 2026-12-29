const { Router } = require('express');
const demandController = require('../controllers/demandController');
const { optionalAuthenticate } = require('../middleware/authMiddleware');

const router = Router();

router.get('/', (req, res, next) => demandController.getDemands(req, res, next));
router.get('/:id', (req, res, next) => demandController.getDemandById(req, res, next));
router.post('/', optionalAuthenticate, (req, res, next) => demandController.createDemand(req, res, next));

module.exports = router;
