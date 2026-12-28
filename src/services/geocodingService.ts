export async function geocodeCity(city: string, signal: AbortSignal) {
  const key = process.env.REACT_APP_OPENCAGE_KEY;
  if (!key) throw new Error('OpenCage key missing');

  const query = new URLSearchParams({ q: city, key, limit: '1' });
  const response = await fetch(`https://api.opencagedata.com/geocode/v1/json?${query}`, { signal });
  if (!response.ok) throw new Error('City lookup failed');

  const { results } = await response.json();
  if (!results.length) return null;
  const { lat, lng } = results[0].geometry;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new Error('Invalid coordinates');
  }
  return { lat: Number(lat), lon: Number(lng) };
}
