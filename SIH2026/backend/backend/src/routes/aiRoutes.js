const { Router } = require('express');
const aiController = require('../controllers/aiController');

const router = Router();

router.post('/price-prediction', (req, res, next) => aiController.predictFairPrice(req, res, next));
router.get('/demand-forecast', (req, res, next) => aiController.forecastDemand(req, res, next));
router.post('/quality-analysis', (req, res, next) => aiController.analyzeQuality(req, res, next));

module.exports = router;
