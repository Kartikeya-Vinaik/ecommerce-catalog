import React from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ products, loading, error }) {
  if (loading) return <div className="state-message">Loading products...</div>;
  if (error) return <div className="state-message error">Failed to load products: {error}</div>;
  if (products.length === 0) return <div className="state-message">No products match your filters.</div>;

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
