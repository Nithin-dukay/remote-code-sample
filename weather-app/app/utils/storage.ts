export interface FavoriteCity {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export interface SearchHistoryItem {
  name: string;
  country: string;
  timestamp: number;
}

const FAVORITES_KEY = 'weather_favorites';
const HISTORY_KEY = 'weather_history';
const THEME_KEY = 'weather_theme';
const MAX_HISTORY = 10;

export const storage = {
  // Favorites
  getFavorites: (): FavoriteCity[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(FAVORITES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addFavorite: (city: FavoriteCity): void => {
    if (typeof window === 'undefined') return;
    try {
      const favorites = storage.getFavorites();
      const exists = favorites.some(
        (fav) => fav.name === city.name && fav.country === city.country
      );
      if (!exists) {
        favorites.push(city);
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      }
    } catch (error) {
      console.error('Error adding favorite:', error);
    }
  },

  removeFavorite: (cityName: string, country: string): void => {
    if (typeof window === 'undefined') return;
    try {
      const favorites = storage.getFavorites();
      const filtered = favorites.filter(
        (fav) => !(fav.name === cityName && fav.country === country)
      );
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  },

  isFavorite: (cityName: string, country: string): boolean => {
    const favorites = storage.getFavorites();
    return favorites.some(
      (fav) => fav.name === cityName && fav.country === country
    );
  },

  // Search History
  getHistory: (): SearchHistoryItem[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addToHistory: (city: SearchHistoryItem): void => {
    if (typeof window === 'undefined') return;
    try {
      let history = storage.getHistory();
      // Remove duplicate if exists
      history = history.filter(
        (item) => !(item.name === city.name && item.country === city.country)
      );
      // Add to beginning
      history.unshift(city);
      // Keep only MAX_HISTORY items
      history = history.slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Error adding to history:', error);
    }
  },

  clearHistory: (): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  },

  // Theme
  getTheme: (): 'light' | 'dark' => {
    if (typeof window === 'undefined') return 'light';
    try {
      const theme = localStorage.getItem(THEME_KEY);
      return theme === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  },

  setTheme: (theme: 'light' | 'dark'): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      console.error('Error setting theme:', error);
    }
  },
};
