const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .trim()
  .replace(/\/+$/, '');

export async function fetchDashboardStats() {
  const response = await fetch(`${API_BASE_URL}/dashboard`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    const error = new Error(
      payload?.message || `Failed to load dashboard statistics (${response.status}).`
    );
    error.status = response.status;
    throw error;
  }

  return response.json();
}
