const express = require('express');
const productController = require('../controllers/productController');
const {
  validate,
  listProductsRules,
  productIdRules,
  createProductRules,
  updateProductRules,
} = require('../middleware/validators');

const router = express.Router();

// RESTful resource routes for /api/products
router.get('/', listProductsRules, validate, productController.getProducts);
router.get('/:id', productIdRules, validate, productController.getProduct);
router.post('/', createProductRules, validate, productController.createProduct);
router.patch('/:id', updateProductRules, validate, productController.updateProduct);
router.delete('/:id', productIdRules, validate, productController.deleteProduct);

module.exports = router;
