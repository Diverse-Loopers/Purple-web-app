const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, getCategories, createProduct, updateProduct,
  deleteProduct, createCategory, getBanners
} = require('../controllers/products.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// Public
router.get('/', getProducts);
router.get('/categories/all', getCategories);
router.get('/banners/active', getBanners);
router.get('/:id', getProduct);

// Admin only
router.post('/', authMiddleware, adminOnly, createProduct);
router.put('/:id', authMiddleware, adminOnly, updateProduct);
router.delete('/:id', authMiddleware, adminOnly, deleteProduct);
router.post('/categories', authMiddleware, adminOnly, createCategory);

module.exports = router;
