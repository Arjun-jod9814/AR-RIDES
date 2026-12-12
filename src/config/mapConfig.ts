/**
 * Centralized Map and CARTO Basemaps Configuration for AR-RIDES
 * 
 * Manages CARTO Basemaps API key resolution, tile URL generation,
 * attribution compliance, and layer definitions.
 */

// Placeholder constant used when no API key is supplied
export const CARTO_BASEMAPS_API_KEY_PLACEHOLDER = 'YOUR_CARTO_BASEMAPS_API_KEY';

/**
 * Resolves the CARTO Basemaps API key from environment or window globals.
 * Priority:
 * 1. Vite client env: import.meta.env.VITE_CARTO_BASEMAPS_API_KEY
 * 2. Vite defined env: process.env.CARTO_BASEMAPS_API_KEY
 * 3. Runtime window config: (window as any).__CARTO_BASEMAPS_API_KEY__
 */
export function getCartoApiKey(): string {
  if (typeof window !== 'undefined') {
    const runtimeKey = (window as any).__CARTO_BASEMAPS_API_KEY__ || (window as any).__ENV__?.CARTO_BASEMAPS_API_KEY;
    if (runtimeKey && runtimeKey !== CARTO_BASEMAPS_API_KEY_PLACEHOLDER) {
      return runtimeKey.trim();
    }
  }

  // Check Vite client-side environment variables
  try {
    const viteKey = (import.meta as any).env?.VITE_CARTO_BASEMAPS_API_KEY;
    if (viteKey && viteKey !== CARTO_BASEMAPS_API_KEY_PLACEHOLDER) {
      return viteKey.trim();
    }
  } catch {
    // Ignore in non-Vite or node environments
  }

  // Check Vite defined process.env variable if injected
  try {
    const processKey = process.env.CARTO_BASEMAPS_API_KEY;
    if (processKey && processKey !== CARTO_BASEMAPS_API_KEY_PLACEHOLDER) {
      return processKey.trim();
    }
  } catch {
    // Ignore ReferenceError if process is not defined in browser
  }

  return CARTO_BASEMAPS_API_KEY_PLACEHOLDER;
}

/**
 * Checks whether a valid (non-placeholder, non-empty) CARTO API key is active.
 */
export function isCartoKeyConfigured(): boolean {
  const key = getCartoApiKey();
  return Boolean(key && key !== CARTO_BASEMAPS_API_KEY_PLACEHOLDER && key.length > 5);
}

/**
 * Appends the CARTO key parameter (?key=...) to a URL cleanly without
 * duplicating query parameters or breaking URL template tokens.
 */
export function attachCartoKey(url: string, apiKey: string = getCartoApiKey()): string {
  if (!apiKey || apiKey === CARTO_BASEMAPS_API_KEY_PLACEHOLDER) {
    return url;
  }
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}key=${encodeURIComponent(apiKey)}`;
}

/**
 * Standard CARTO Basemap Styles:
 * - dark_all: Dark Matter (full features with roads, POIs, labels)
 * - dark_nolabels: Dark Matter base without text
 * - dark_only_labels: Dark Matter text and marker overlays
 * - voyager: High-contrast detailed navigational style
 * - light_all: Positron crisp light style
 */
export const CARTO_SUBDOMAINS = ['a', 'b', 'c', 'd'] as const;

export function getCartoRasterTiles(
  styleType: 'dark_all' | 'dark_nolabels' | 'dark_only_labels' | 'voyager' | 'light_all' = 'dark_all',
  retina: boolean = false
): string[] {
  const retinaSuffix = retina ? '@2x' : '';
  const apiKey = getCartoApiKey();
  
  return CARTO_SUBDOMAINS.map(subdomain => {
    const baseUrl = `https://${subdomain}.basemaps.cartocdn.com/rastertiles/${styleType}/{z}/{x}/{y}${retinaSuffix}.png`;
    return attachCartoKey(baseUrl, apiKey);
  });
}

/**
 * Vector GL Style URLs (for MapLibre native vector rendering)
 */
export function getCartoVectorStyleUrl(
  styleName: 'dark-matter-gl-style' | 'voyager-gl-style' | 'positron-gl-style' = 'dark-matter-gl-style'
): string {
  const baseUrl = `https://basemaps.cartocdn.com/gl/${styleName}/style.json`;
  return attachCartoKey(baseUrl, getCartoApiKey());
}

/**
 * Standard required attribution text for CARTO & OpenStreetMap
 */
export const CARTO_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>';

/**
 * Default Kathmandu Valley map coordinates
 */
export const DEFAULT_MAP_CENTER = {
  lat: 27.7172,
  lng: 85.3240,
  zoom: 14,
  pitch: 52,
  bearing: 0
};
