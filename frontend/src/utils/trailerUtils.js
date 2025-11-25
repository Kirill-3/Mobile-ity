/**
 * Converts YouTube URLs to embeddable format
 * @param {string} trailerUrl - The trailer URL from the API
 * @returns {string} The embeddable YouTube URL or original URL
 */
export function normalizeTrailerUrl(trailerUrl) {
  if (!trailerUrl) {
    return trailerUrl;
  }

  // Handle youtube.com/watch?v=... URLs
  if (trailerUrl.includes('youtube.com')) {
    try {
      const videoId = new URL(trailerUrl).searchParams.get('v');
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    } catch (e) {
      console.error('Failed to parse YouTube URL:', e);
    }
  }
  
  // Handle youtu.be/... URLs
  if (trailerUrl.includes('youtu.be')) {
    const videoId = trailerUrl.split('/').pop().split('?')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }

  return trailerUrl;
}
