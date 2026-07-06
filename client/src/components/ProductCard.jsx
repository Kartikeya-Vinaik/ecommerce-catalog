import React from 'react';

export default function ProductCard({ product }) {
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;

  return (
    <div className="product-card">
      <div className="product-image-placeholder">{product.name.charAt(0)}</div>
      <div className="product-info">
        <div className="product-category">{product.category?.name}</div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-meta">
          <span className="product-rating">★ {product.rating.toFixed(1)}</span>
          <span className={`product-stock ${product.stock === 0 ? 'out' : ''}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>
        <div className="product-price">
          {hasDiscount ? (
            <>
              <span className="price-original">${product.price.toFixed(2)}</span>
              <span className="price-discounted">${product.discountPrice.toFixed(2)}</span>
            </>
          ) : (
            <span className="price-discounted">${product.price.toFixed(2)}</span>
          )}
        </div>
      </div>
    </div>
  );
}
