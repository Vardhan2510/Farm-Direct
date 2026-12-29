const { Router } = require('express');
const groupController = require('../controllers/groupController');
const { authenticate } = require('../middleware/authMiddleware');

const router = Router();

router.get('/', (req, res, next) => groupController.getGroups(req, res, next));
router.get('/:id', (req, res, next) => groupController.getGroupById(req, res, next));
router.post('/', authenticate, (req, res, next) => groupController.createGroup(req, res, next));
router.post('/:id/join', authenticate, (req, res, next) => groupController.joinGroup(req, res, next));

module.exports = router;
