/**
 * Normalizes a YouTube URL to its canonical video ID format.
 * This function handles various YouTube URL formats, including:
 * - Standard watch URLs (e.g., https://www.youtube.com/watch?v=VIDEO_ID)
 * - Shortened URLs (e.g., https://youtu.be/VIDEO_ID)
 * - URLs with timestamps or other parameters (e.g., https://www.youtube.com/watch?v=VIDEO_ID&t=10s)
 * - Playlist URLs (it will extract the video ID if present, otherwise return null)
 *
 * @param {string} url The YouTube URL to normalize.
 * @returns {string | null} The normalized YouTube video URL (e.g., https://www.youtube.com/watch?v=VIDEO_ID)
 *                          or null if the URL is not a valid YouTube video URL.
 */
function normalizeYoutubeUrl(url) {
    if (!url || typeof url !== 'string') {
        return null;
    }

    let videoId = null;

    // Regex for standard YouTube watch URLs
    const watchRegex = /(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|watch\?(?:\S*?&?v=))|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(watchRegex);

    if (match && match[1]) {
        videoId = match[1];
    }

    if (videoId) {
        return `https://www.youtube.com/watch?v=${videoId}`;
    }

    return null;
}

module.exports = {
    normalizeYoutubeUrl
};
