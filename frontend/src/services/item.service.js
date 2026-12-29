const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .trim()
  .replace(/\/+$/, '');

async function parseError(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  const error = new Error(
    payload?.message || `Request failed with status ${response.status}.`
  );
  error.status = response.status;
  error.fieldErrors = payload?.errors || {};
  return error;
}

export async function fetchItems(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search && filters.search.trim()) {
    params.set('search', filters.search.trim());
  }
  if (filters.reportType && filters.reportType.trim()) {
    params.set('reportType', filters.reportType.trim());
  }
  if (filters.category && filters.category.trim()) {
    params.set('category', filters.category.trim());
  }

  const queryString = params.toString();
  const url = `${API_BASE_URL}/items${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json();
}

export async function fetchItemById(id) {
  const response = await fetch(`${API_BASE_URL}/items/${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json();
}

export async function createItem(itemData) {
  const response = await fetch(`${API_BASE_URL}/items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(itemData),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json();
}

export async function updateItem(id, updates) {
  const response = await fetch(`${API_BASE_URL}/items/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json();
}

export async function deleteItem(id) {
  const response = await fetch(`${API_BASE_URL}/items/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json();
}
