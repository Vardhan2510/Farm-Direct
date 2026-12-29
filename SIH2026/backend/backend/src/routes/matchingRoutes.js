const { Router } = require('express');
const matchingController = require('../controllers/matchingController');

const router = Router();

router.get('/', (req, res, next) => matchingController.getMatches(req, res, next));

module.exports = router;
