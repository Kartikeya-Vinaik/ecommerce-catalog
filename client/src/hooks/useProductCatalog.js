import { useEffect, useState, useCallback } from 'react';
import { getProducts } from '../services/api';

const DEFAULT_FILTERS = {
  search: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  inStock: '',
  sort: 'newest',
  page: 1,
  limit: 8,
};

/**
 * Owns all catalog-browsing state in one place: current filters, the
 * fetched page of products, loading/error state, and pagination meta.
 * Components just read from this hook and call `setFilter`/`goToPage`.
 */
export function useProductCatalog() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getProducts(filters)
      .then((data) => {
        if (cancelled) return;
        setProducts(data.items);
        setPagination(data.pagination);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  // Updating any filter other than page resets back to page 1.
  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const goToPage = useCallback((page) => setFilters((prev) => ({ ...prev, page })), []);

  return { filters, products, pagination, loading, error, setFilter, resetFilters, goToPage };
}
