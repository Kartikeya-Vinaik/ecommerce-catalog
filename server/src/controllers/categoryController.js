const categoryService = require('../services/categoryService');
const { asyncHandler } = require('../utils/ApiError');

const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.listCategories();
  res.status(200).json({ success: true, categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  res.status(201).json({ success: true, category });
});

module.exports = { getCategories, createCategory };
