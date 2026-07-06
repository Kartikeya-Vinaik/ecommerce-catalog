import React from 'react';
import { useProductCatalog } from '../hooks/useProductCatalog';
import SearchBar from '../components/SearchBar';
import FilterSidebar from '../components/FilterSidebar';
import ProductGrid from '../components/ProductGrid';
import Pagination from '../components/Pagination';

export default function CatalogPage() {
  const { filters, products, pagination, loading, error, setFilter, resetFilters, goToPage } = useProductCatalog();

  return (
    <div className="catalog-page">
      <header className="catalog-header">
        <h1>Product Catalog</h1>
        <SearchBar value={filters.search} onChange={(value) => setFilter('search', value)} />
      </header>

      <div className="catalog-body">
        <FilterSidebar filters={filters} onFilterChange={setFilter} onReset={resetFilters} />

        <main className="catalog-main">
          <ProductGrid products={products} loading={loading} error={error} />
          <Pagination pagination={pagination} onPageChange={goToPage} />
        </main>
      </div>
    </div>
  );
}
