import React, { useEffect, useState } from 'react';
import { getCategories } from '../services/api';

export default function FilterSidebar({ filters, onFilterChange, onReset }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  const topLevel = categories.filter((c) => !c.parent);
  const childrenOf = (parentId) => categories.filter((c) => c.parent?._id === parentId);

  return (
    <aside className="filter-sidebar">
      <div className="filter-header">
        <h2>Filters</h2>
        <button className="link-button" onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="filter-group">
        <label>Category</label>
        <select value={filters.category} onChange={(e) => onFilterChange('category', e.target.value)}>
          <option value="">All categories</option>
          {topLevel.map((cat) => (
            <React.Fragment key={cat._id}>
              <option value={cat._id}>{cat.name}</option>
              {childrenOf(cat._id).map((child) => (
                <option key={child._id} value={child._id}>
                  &nbsp;&nbsp;— {child.name}
                </option>
              ))}
            </React.Fragment>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Price range</label>
        <div className="price-range">
          <input
            type="number"
            placeholder="Min"
            min="0"
            value={filters.minPrice}
            onChange={(e) => onFilterChange('minPrice', e.target.value)}
          />
          <span>–</span>
          <input
            type="number"
            placeholder="Max"
            min="0"
            value={filters.maxPrice}
            onChange={(e) => onFilterChange('maxPrice', e.target.value)}
          />
        </div>
      </div>

      <div className="filter-group">
        <label>Minimum rating</label>
        <select value={filters.minRating} onChange={(e) => onFilterChange('minRating', e.target.value)}>
          <option value="">Any rating</option>
          <option value="4">4★ & up</option>
          <option value="3">3★ & up</option>
          <option value="2">2★ & up</option>
        </select>
      </div>

      <div className="filter-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={filters.inStock === 'true'}
            onChange={(e) => onFilterChange('inStock', e.target.checked ? 'true' : '')}
          />
          In stock only
        </label>
      </div>

      <div className="filter-group">
        <label>Sort by</label>
        <select value={filters.sort} onChange={(e) => onFilterChange('sort', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top rated</option>
          <option value="name_asc">Name: A-Z</option>
        </select>
      </div>
    </aside>
  );
}
