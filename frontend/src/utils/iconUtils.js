/**
 * Normalizes an icon URL by prefixing relative paths with the backend host
 * @param {string} iconUrl - The icon URL from the API
 * @returns {string} The normalized icon URL
 */
export function normalizeIconUrl(iconUrl) {
  if (!iconUrl || iconUrl.startsWith('http')) {
    return iconUrl;
  }
  
  const iconPath = iconUrl.startsWith('/') ? iconUrl : `/${iconUrl}`;
  return `http://127.0.0.1:8000/game-data${iconPath}`;
}
