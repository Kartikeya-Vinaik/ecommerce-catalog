/**
 * Translates validated query-string params into a MongoDB filter + sort
 * object. Kept separate from the service/controller so the "how do we
 * interpret ?minPrice=&category=&sort=" logic has one home and is easy
 * to unit test or extend (e.g. adding a new filter later).
 */
function buildProductFilter(query) {
  const filter = { isActive: true };

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  if (query.category) {
    filter.category = query.category; // expects a Category ObjectId
  }

  if (query.brand) {
    filter.brand = { $regex: `^${escapeRegex(query.brand)}$`, $options: 'i' };
  }

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  if (query.minRating) {
    filter.rating = { $gte: Number(query.minRating) };
  }

  if (query.inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (query.tags) {
    const tagList = String(query.tags)
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (tagList.length) filter.tags = { $in: tagList };
  }

  return filter;
}

const SORT_MAP = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  newest: { createdAt: -1 },
  rating: { rating: -1 },
  name_asc: { name: 1 },
};

function buildSort(query) {
  if (query.search) {
    // Text search relevance score wins when a search term is present.
    return { score: { $meta: 'textScore' } };
  }
  return SORT_MAP[query.sort] || { createdAt: -1 };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { buildProductFilter, buildSort };
