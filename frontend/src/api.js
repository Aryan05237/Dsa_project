/**
 * API service client for Estoria Goa Property Valuation (Regression Mode).
 * Automatically detects web vs. Capacitor Android native app runtime.
 */

function getBaseUrl() {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage?.getItem('estoria_api_url');
    if (saved) return saved;
    const isCapacitor =
      window.location?.protocol === 'capacitor:' ||
      window.location?.hostname === 'localhost' && window.Capacitor?.isNativePlatform?.();
    if (isCapacitor) {
      return 'http://10.0.2.2:5000/api';
    }
  }
  return '/api';
}

export async function fetchLocations() {
  const res = await fetch(`${getBaseUrl()}/locations`);
  if (!res.ok) throw new Error('Failed to fetch locations');
  return res.json();
}

export async function fetchDataset(page = 1, limit = 50, location = '', minBhk = null) {
  let url = `${getBaseUrl()}/dataset?page=${page}&limit=${limit}`;
  if (location) url += `&location=${encodeURIComponent(location)}`;
  if (minBhk !== null) url += `&min_bhk=${minBhk}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch dataset');
  return res.json();
}

export async function predictPrice(payload) {
  const res = await fetch(`${getBaseUrl()}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to predict price');
  return res.json();
}
