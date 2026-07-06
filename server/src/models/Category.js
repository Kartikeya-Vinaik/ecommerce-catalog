const mongoose = require('mongoose');

/**
 * Categories support one level of parent/child nesting (e.g.
 * "Electronics" -> "Laptops") without needing a separate join table.
 * `slug` gives clean, indexable URLs (/categories/laptops) instead of
 * exposing raw ObjectIds to the frontend.
 */
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 60,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null, // null => top-level category
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
  },
  { timestamps: true }
);

// Fast "list all children of parent X" lookups (used to build category trees/menus).
categorySchema.index({ parent: 1 });

module.exports = mongoose.model('Category', categorySchema);
