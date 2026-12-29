const { Router } = require('express');
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/authMiddleware');

const router = Router();

router.get('/', (req, res, next) => reviewController.getReviews(req, res, next));
router.post('/', authenticate, (req, res, next) => reviewController.createReview(req, res, next));

module.exports = router;
