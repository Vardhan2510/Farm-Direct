const { Router } = require('express');
const productController = require('../controllers/productController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = Router();

router.get('/', (req, res, next) => productController.getProducts(req, res, next));
router.get('/:id', (req, res, next) => productController.getProductById(req, res, next));

// Protected farmer/admin product mutation routes
router.post('/', authenticate, authorize('FARMER', 'ADMIN'), (req, res, next) => productController.createProduct(req, res, next));
router.put('/:id', authenticate, authorize('FARMER', 'ADMIN'), (req, res, next) => productController.updateProduct(req, res, next));
router.patch('/:id', authenticate, authorize('FARMER', 'ADMIN'), (req, res, next) => productController.updateProduct(req, res, next));
router.delete('/:id', authenticate, authorize('FARMER', 'ADMIN'), (req, res, next) => productController.deleteProduct(req, res, next));

module.exports = router;
