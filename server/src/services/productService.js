const Product = require('../models/Product');
const Category = require('../models/Category');
const { ApiError } = require('../utils/ApiError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const { buildProductFilter, buildSort } = require('../utils/queryBuilder');
const { slugify } = require('../utils/slugify');

/**
 * Product service: owns every business rule around products. Controllers
 * call into this layer and never touch Mongoose models directly — this
 * is what "modular backend services" means in practice: swap the DB,
 * add caching, or reuse this logic from a CLI script/cron job later
 * without rewriting anything above this layer.
 */

async function listProducts(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = buildProductFilter(query);
  const sort = buildSort(query);

  const projection = query.search ? { score: { $meta: 'textScore' } } : {};

  const [items, total] = await Promise.all([
    Product.find(filter, projection)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('category', 'name slug')
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

async function getProductById(id) {
  const product = await Product.findOne({ _id: id, isActive: true }).populate('category', 'name slug').lean();
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
}

async function createProduct(data) {
  const category = await Category.findById(data.category);
  if (!category) throw new ApiError(400, 'category does not reference an existing category');

  const slugBase = slugify(data.name);
  const slug = await ensureUniqueSlug(slugBase);

  const product = await Product.create({ ...data, slug });
  return product;
}

async function updateProduct(id, updates) {
  if (updates.category) {
    const category = await Category.findById(updates.category);
    if (!category) throw new ApiError(400, 'category does not reference an existing category');
  }

  if (updates.name) {
    updates.slug = await ensureUniqueSlug(slugify(updates.name), id);
  }

  const product = await Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
}

async function deactivateProduct(id) {
  // Soft delete: catalog history/orders referencing this product stay valid.
  const product = await Product.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
}

async function ensureUniqueSlug(base, excludeId = null) {
  let slug = base;
  let suffix = 1;
  // Small, bounded loop — catalog slugs rarely collide more than once or twice.
  while (await Product.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${base}-${suffix++}`;
  }
  return slug;
}

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
};
