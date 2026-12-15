/**
 * Live weather & location search using Open-Meteo (free, no API key required).
 * Gracefully returns null when offline so the app continues working seamlessly.
 */

export async function fetchLiveWeather(lat, lon) {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
      `&longitude=${encodeURIComponent(lon)}` +
      `&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !data.current) return null;
    return {
      tempC: Math.round(data.current.temperature_2m),
      windKmh: Math.round(data.current.wind_speed_10m),
      weatherCode: data.current.weather_code ?? null,
      timezone: data.timezone || null,
      isLive: true,
      syncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  } catch {
    return null;
  }
}

export async function searchLocations(query, lang = 'en') {
  const q = String(query || '').trim();
  if (q.length < 2) return [];
  try {
    const baseLang = String(lang).split('-')[0];
    const url =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}` +
      `&count=5&language=${encodeURIComponent(baseLang)}&format=json`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map((r) => ({
      name: r.name,
      admin1: r.admin1 || '',
      country: r.country || '',
      countryCode: (r.country_code || 'INTL').toUpperCase(),
      lat: r.latitude,
      lon: r.longitude,
    }));
  } catch {
    return [];
  }
}

export async function reverseGeocode(lat, lon, lang = 'en') {
  try {
    const baseLang = String(lang).split('-')[0];
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2` +
      `&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}` +
      `&zoom=12&accept-language=${encodeURIComponent(baseLang)}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data?.address || {};
    const city =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.suburb ||
      addr.county ||
      addr.state ||
      '';
    const country = addr.country || '';
    const countryCode = (addr.country_code || '').toUpperCase();
    if (!city && !country) return null;
    return { city, country, countryCode };
  } catch {
    return null;
  }
}
