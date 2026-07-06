/**
 * Turns "Wireless Mouse 2.0" into "wireless-mouse-2-0" for clean,
 * URL-safe, indexable identifiers.
 */
function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = { slugify };
