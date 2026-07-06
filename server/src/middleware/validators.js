const { query, body, param, validationResult } = require('express-validator');
const { ApiError } = require('../utils/ApiError');

/**
 * Runs after any validation-rule array below; collects express-validator's
 * results and turns the first failure into a clean 400 error instead of
 * letting bad data reach the database layer.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array()[0];
    return next(new ApiError(400, `${first.path}: ${first.msg}`));
  }
  next();
}

// ---- Product rules ----

const listProductsRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('minRating').optional().isFloat({ min: 0, max: 5 }),
  query('category').optional().isMongoId(),
  query('sort').optional().isIn(['price_asc', 'price_desc', 'newest', 'rating', 'name_asc']),
  query('inStock').optional().isIn(['true', 'false']),
  query('search').optional().isString().trim().isLength({ max: 100 }),
];

const productIdRules = [param('id').isMongoId().withMessage('Invalid product id')];

const createProductRules = [
  body('name').isString().trim().isLength({ min: 2, max: 150 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('price').isFloat({ min: 0 }),
  body('discountPrice').optional({ nullable: true }).isFloat({ min: 0 }),
  body('category').isMongoId().withMessage('category must be a valid category id'),
  body('brand').optional().isString().trim().isLength({ max: 60 }),
  body('stock').isInt({ min: 0 }),
  body('rating').optional().isFloat({ min: 0, max: 5 }),
  body('images').optional().isArray(),
  body('tags').optional().isArray(),
];

const updateProductRules = [
  param('id').isMongoId(),
  body('name').optional().isString().trim().isLength({ min: 2, max: 150 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('price').optional().isFloat({ min: 0 }),
  body('discountPrice').optional({ nullable: true }).isFloat({ min: 0 }),
  body('category').optional().isMongoId(),
  body('brand').optional().isString().trim().isLength({ max: 60 }),
  body('stock').optional().isInt({ min: 0 }),
  body('rating').optional().isFloat({ min: 0, max: 5 }),
  body('images').optional().isArray(),
  body('tags').optional().isArray(),
];

// ---- Category rules ----

const createCategoryRules = [
  body('name').isString().trim().isLength({ min: 2, max: 60 }),
  body('description').optional().isString().trim().isLength({ max: 500 }),
  body('parent').optional({ nullable: true }).isMongoId(),
];

module.exports = {
  validate,
  listProductsRules,
  productIdRules,
  createProductRules,
  updateProductRules,
  createCategoryRules,
};
