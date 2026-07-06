const mongoose = require('mongoose');

/**
 * Core catalog entity. Field choices and indexes below are driven
 * directly by the query patterns the API needs to support:
 *   - free-text search on name/description       -> text index
 *   - filter by category                          -> single index
 *   - filter/sort by price                        -> single index
 *   - filter by brand, inStock, rating             -> single indexes
 *   - combined "browse category sorted by price"  -> compound index
 */
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discountPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    brand: {
      type: String,
      trim: true,
      default: 'Generic',
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    images: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true, // soft "delete"/deactivate instead of hard-deleting catalog data
    },
  },
  { timestamps: true }
);

// --- Indexes, chosen to match the query patterns above ---

// Full-text search across name + description, weighted so name matches rank higher.
productSchema.index(
  { name: 'text', description: 'text' },
  { weights: { name: 5, description: 1 }, name: 'ProductTextIndex' }
);

productSchema.index({ category: 1, price: 1 }); // "browse category, sort by price"
productSchema.index({ brand: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isActive: 1 });

// Virtual: effective price the customer actually pays.
productSchema.virtual('finalPrice').get(function () {
  return this.discountPrice != null ? this.discountPrice : this.price;
});
productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
