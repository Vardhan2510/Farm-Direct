const productService = require('../services/productService');
const { sendSuccess } = require('../utils/response');

class ProductController {
  async getProducts(req, res, next) {
    try {
      const filters = {};
      if (req.query.farmerId) filters.farmerId = req.query.farmerId;
      if (req.query.userId) filters.userId = req.query.userId;
      if (req.query.category) filters.category = req.query.category;
      const products = await productService.getAllProducts(filters);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Products retrieved successfully',
        data: products
      });
    } catch (error) {
      next(error);
    }
  }

  async getProductById(req, res, next) {
    try {
      const product = await productService.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Product retrieved successfully',
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  async createProduct(req, res, next) {
    try {
      const product = await productService.createProduct(req.body, req.user);
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Product created successfully',
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProduct(req, res, next) {
    try {
      const product = await productService.updateProduct(req.params.id, req.body, req.user);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Product updated successfully',
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteProduct(req, res, next) {
    try {
      const result = await productService.deleteProduct(req.params.id, req.user);
      return sendSuccess(res, {
        statusCode: 200,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProductController();
