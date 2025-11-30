/**
 * Speech command constants and configuration
 */

export const WAKE_WORD = "hey platform";
export const WAKE_THRESHOLD = 0.7;
export const COMMAND_THRESHOLD = 0.6;

export const COMMANDS = {
  "browse games": "/browse-games",
  "forums": "/forums",
  "favourites": "/favourites",
  "account": "/account",
  "home": "/",
  "back": "back",
  "go back": "back"
};

export const GAME_PREFIXES = ["open", "play", "launch", "start"];
export const SEARCH_PREFIXES = ["search for", "search", "find", "look for", "show me"];
export const SHOW_ALL_COMMANDS = ["show all games", "all games", "show all", "clear search"];
