const API_URL = 'https://open.er-api.com/v6/latest';
const TIMEOUT_MS = 10000;

export async function getLatestRates(baseCurrency) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}/${baseCurrency}`, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }
    const data = await response.json();
    if (data.result !== 'success' || !data.rates) {
      throw new Error(data['error-type'] ? `API error: ${data['error-type']}` : 'Unexpected API response');
    }
    return {
      base: data.base_code,
      rates: data.rates,
      lastUpdate: new Date(data.time_last_update_unix * 1000).toISOString(),
      nextUpdate: new Date(data.time_next_update_unix * 1000).toISOString(),
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Check your connection and try again.');
    }
    if (error.message === 'Network request failed') {
      throw new Error('No internet connection. Please try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
