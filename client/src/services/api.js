const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Every network call in the app goes through here. Components never
 * construct fetch() calls themselves — this is what "API-driven frontend
 * architecture" means in practice: the UI is a pure consumer of a
 * documented REST contract, and swapping the backend's base URL (or even
 * the whole backend) only ever touches this one file.
 */
async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }

  return data;
}

export function getProducts(params = {}) {
  const query = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''))
  ).toString();
  return request(`/products${query ? `?${query}` : ''}`);
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

export function getCategories() {
  return request('/categories');
}
