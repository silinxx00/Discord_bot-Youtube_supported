const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data'); // Assuming a 'data' directory in the root
const SONGS_COUNT_FILE = path.join(DATA_DIR, 'songs_listened_count.json'); // Changed to .json
const SONGS_IN_DAY_FILE = path.join(DATA_DIR, 'songs_listened_in_a_day.json');

// Ensure the data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

/**
 * Helper to format timestamp to 'yyyy-MM-dd HH:mm:ss'
 * @param {number} timestamp
 * @returns {string}
 */
function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Helper to format timestamp to 'HH:mm:ss'
 * @param {number} timestamp
 * @returns {string}
 */
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

/**
 * Reads the songs listened count data from the .json file.
 * @returns {Object<string, {count: number, lastPlayed: string}>}
 */
function readSongsCount() {
    if (!fs.existsSync(SONGS_COUNT_FILE)) {
        return {};
    }
    const content = fs.readFileSync(SONGS_COUNT_FILE, 'utf8');
    try {
        return JSON.parse(content);
    } catch (e) {
        console.error('Error parsing songs_listened_count.json:', e);
        return {};
    }
}

/**
 * Writes the songs listened count data to the .json file, sorted by count descending.
 * @param {Object<string, {count: number, lastPlayed: string}>} data
 */
function writeSongsCount(data) {
    // Convert object to array for sorting, then back to object for writing
    const sortedEntries = Object.entries(data).sort(([, a], [, b]) => b.count - a.count);
    const sortedData = {};
    for (const [link, value] of sortedEntries) {
        sortedData[link] = value;
    }
    fs.writeFileSync(SONGS_COUNT_FILE, JSON.stringify(sortedData, null, 2), 'utf8');
}

/**
 * Reads the songs listened in a day data from the .json file.
 * @returns {Object<string, Object<string, Array<{timestamp: string, requestedByName: string}>>>}
 */
function readSongsInADay() {
    if (!fs.existsSync(SONGS_IN_DAY_FILE)) {
        return {};
    }
    const content = fs.readFileSync(SONGS_IN_DAY_FILE, 'utf8');
    try {
        return JSON.parse(content);
    } catch (e) {
        console.error('Error parsing songs_listened_in_a_day.json:', e);
        return {};
    }
}

/**
 * Writes the songs listened in a day data to the .json file.
 * @param {Object<string, Object<string, Array<{timestamp: string, requestedByName: string}>>>} data
 */
function writeSongsInADay(data) {
    fs.writeFileSync(SONGS_IN_DAY_FILE, JSON.stringify(data, null, 2), 'utf8');
}

/**
 * Logs a song play event, updating both data files.
 * @param {string} youtubeLink The normalized YouTube link of the song.
 * @param {string} memberId The Discord user ID who requested the song. (kept for consistency but not used in file)
 * @param {string} memberName The Discord user's display name who requested the song.
 */
function logSongPlay(youtubeLink, memberId, memberName) {
    const now = Date.now();
    const today = new Date(now).toISOString().split('T')[0]; // YYYY-MM-DD

    // Update songs_listened_count.json
    const songsCountData = readSongsCount();
    if (songsCountData[youtubeLink]) {
        songsCountData[youtubeLink].count++;
        songsCountData[youtubeLink].lastPlayed = formatDateTime(now);
    } else {
        songsCountData[youtubeLink] = { count: 1, lastPlayed: formatDateTime(now) };
    }
    writeSongsCount(songsCountData);

    // Update songs_listened_in_a_day.json
    let songsInADayData = readSongsInADay(); // Use let because we might reassign

    // Clear previous day's data if current date is new
    const existingDates = Object.keys(songsInADayData);
    if (existingDates.length > 0 && !existingDates.includes(today)) {
        console.log(`New day detected. Clearing song play data for previous day(s).`);
        // Overwrite to effectively "refresh" for the new day
        songsInADayData = { [today]: {} };
    } else if (existingDates.length === 0) {
        songsInADayData = { [today]: {} };
    }


    if (!songsInADayData[today][youtubeLink]) {
        songsInADayData[today][youtubeLink] = [];
    }
    songsInADayData[today][youtubeLink].push({
        timestamp: formatTime(now), // Changed to HH:mm:ss
        requestedByName: memberName // Removed requestedBy
    });
    writeSongsInADay(songsInADayData);
}

module.exports = {
    logSongPlay
};