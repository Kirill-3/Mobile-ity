import stringSimilarity from "string-similarity";

/**
 * Finds the best matching command using fuzzy string matching
 * @param {string} text - The input text to match
 * @param {Object} commands - The commands object to match against
 * @param {number} threshold - The minimum similarity threshold
 * @returns {string|null} The matched command key or null
 */
export const fuzzyFindBestCommand = (text, commands, threshold) => {
  const keys = Object.keys(commands);
  const { bestMatch } = stringSimilarity.findBestMatch(text, keys);
  if (bestMatch.rating >= threshold) {
    return bestMatch.target;
  }
  return null;
};

/**
 * Checks if the text matches the wake word
 * @param {string} text - The input text
 * @param {string} wakeWord - The wake word to match
 * @param {number} threshold - The minimum similarity threshold
 * @returns {boolean} True if wake word is detected
 */
export const detectWakeWord = (text, wakeWord, threshold) => {
  const wakeRating = stringSimilarity.compareTwoStrings(text, wakeWord);
  return wakeRating >= threshold || text.includes(wakeWord);
};

/**
 * Checks if text matches any command in the list with fuzzy matching
 * @param {string} text - The input text
 * @param {string[]} commands - Array of command strings
 * @param {number} threshold - The minimum similarity threshold
 * @returns {boolean} True if any command matches
 */
export const matchesAnyCommand = (text, commands, threshold = 0.7) => {
  return commands.some(cmd => 
    text === cmd || stringSimilarity.compareTwoStrings(text, cmd) >= threshold
  );
};
