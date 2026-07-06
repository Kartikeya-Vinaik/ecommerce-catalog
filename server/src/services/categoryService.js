const Category = require('../models/Category');
const Product = require('../models/Product');
const { ApiError } = require('../utils/ApiError');
const { slugify } = require('../utils/slugify');

async function listCategories() {
  // Returned flat with `parent` populated; the frontend groups top-level
  // vs. child categories itself, keeping this endpoint simple and cacheable.
  return Category.find().populate('parent', 'name slug').sort({ name: 1 }).lean();
}

async function createCategory(data) {
  if (data.parent) {
    const parentExists = await Category.exists({ _id: data.parent });
    if (!parentExists) throw new ApiError(400, 'parent does not reference an existing category');
  }

  const slug = slugify(data.name);
  const existing = await Category.findOne({ slug });
  if (existing) throw new ApiError(409, `Category with slug "${slug}" already exists`);

  return Category.create({ ...data, slug });
}

async function getCategoryProductCount(categoryId) {
  return Product.countDocuments({ category: categoryId, isActive: true });
}

module.exports = { listCategories, createCategory, getCategoryProductCount };
