const productService = require('../services/productService');
const { asyncHandler } = require('../utils/ApiError');

/**
 * Controllers stay thin on purpose: parse request, call the service,
 * shape the response. No business rules or Mongoose queries here —
 * that all lives in services/productService.js.
 */

const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.listProducts(req.query);
  res.status(200).json({ success: true, ...result });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  res.status(200).json({ success: true, product });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ success: true, product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json({ success: true, product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deactivateProduct(req.params.id);
  res.status(204).send();
});

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
