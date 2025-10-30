'use client';

import { useState, useEffect } from 'react';
import { storage, FavoriteCity, SearchHistoryItem } from './utils/storage';

interface WeatherData {
  current: {
    name: string;
    sys: {
      country: string;
      sunrise?: number;
      sunset?: number;
    };
    coord?: {
      lat: number;
      lon: number;
    };
    main: {
      temp: number;
      feels_like: number;
      humidity: number;
      pressure: number;
      temp_min?: number;
      temp_max?: number;
    };
    weather: Array<{
      main: string;
      description: string;
      icon: string;
    }>;
    wind: {
      speed: number;
      deg?: number;
    };
    clouds?: {
      all: number;
    };
    visibility?: number;
    dt?: number;
  };
  forecast: Array<{
    dt: number;
    main: {
      temp: number;
      temp_min?: number;
      temp_max?: number;
    };
    weather: Array<{
      main: string;
      description: string;
      icon: string;
    }>;
  }> | null;
  hourly?: Array<{
    dt: number;
    temp: number;
    feels_like: number;
    weather: Array<{
      main: string;
      description: string;
      icon: string;
    }>;
    pop: number;
    humidity: number;
    wind_speed: number;
  }> | null;
  uvi?: number | null;
  alerts?: Array<{
    event: string;
    description: string;
    start: number;
    end: number;
  }>;
  isDemo?: boolean;
}

interface AirQualityData {
  list: Array<{
    main: {
      aqi: number;
    };
    components: {
      co: number;
      no: number;
      no2: number;
      o3: number;
      so2: number;
      pm2_5: number;
      pm10: number;
      nh3: number;
    };
  }>;
  isDemo?: boolean;
}

export default function Home() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'current' | 'hourly' | 'forecast'>('current');
  const [showFavorites, setShowFavorites] = useState(false);
  const [comparisonCities, setComparisonCities] = useState<WeatherData[]>([]);

  useEffect(() => {
    setTheme(storage.getTheme());
    setFavorites(storage.getFavorites());
    setHistory(storage.getHistory());
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const fetchWeather = async (searchCity: string, addToComparison = false) => {
    if (!searchCity.trim()) {
      setError('Please enter a city name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/weather?city=${encodeURIComponent(searchCity)}&units=${units}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch weather data');
      }

      if (addToComparison) {
        setComparisonCities(prev => [...prev, data]);
      } else {
        setWeather(data);
        
        // Add to history
        const historyItem: SearchHistoryItem = {
          name: data.current.name,
          country: data.current.sys.country,
          timestamp: Date.now(),
        };
        storage.addToHistory(historyItem);
        setHistory(storage.getHistory());

        // Fetch air quality if coordinates available
        if (data.current.coord) {
          fetchAirQuality(data.current.coord.lat, data.current.coord.lon);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      if (!addToComparison) {
        setWeather(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAirQuality = async (lat: number, lon: number) => {
    try {
      const response = await fetch(`/api/airquality?lat=${lat}&lon=${lon}`);
      const data = await response.json();
      setAirQuality(data);
    } catch (err) {
      console.error('Failed to fetch air quality:', err);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const geocodeResponse = await fetch(`/api/geocode?lat=${latitude}&lon=${longitude}`);
          const geocodeData = await geocodeResponse.json();
          
          if (geocodeData && geocodeData.length > 0) {
            const cityName = geocodeData[0].name;
            setCity(cityName);
            await fetchWeather(cityName);
          }
        } catch (err) {
          setError('Failed to get location data');
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError('Unable to retrieve your location');
        setLoading(false);
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWeather(city);
  };

  const toggleUnits = () => {
    const newUnits = units === 'metric' ? 'imperial' : 'metric';
    setUnits(newUnits);
    if (weather) {
      fetchWeather(weather.current.name);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    storage.setTheme(newTheme);
  };

  const toggleFavorite = () => {
    if (!weather) return;
    
    const cityData: FavoriteCity = {
      name: weather.current.name,
      country: weather.current.sys.country,
      lat: weather.current.coord?.lat || 0,
      lon: weather.current.coord?.lon || 0,
    };

    if (storage.isFavorite(cityData.name, cityData.country)) {
      storage.removeFavorite(cityData.name, cityData.country);
    } else {
      storage.addFavorite(cityData);
    }
    setFavorites(storage.getFavorites());
  };

  const isFavorited = weather ? storage.isFavorite(weather.current.name, weather.current.sys.country) : false;

  const getWeatherIcon = (iconCode: string) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getAQILabel = (aqi: number) => {
    const labels = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    return labels[aqi - 1] || 'Unknown';
  };

  const getAQIColor = (aqi: number) => {
    const colors = ['bg-green-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500', 'bg-purple-500'];
    return colors[aqi - 1] || 'bg-gray-500';
  };

  const getUVILabel = (uvi: number) => {
    if (uvi <= 2) return 'Low';
    if (uvi <= 5) return 'Moderate';
    if (uvi <= 7) return 'High';
    if (uvi <= 10) return 'Very High';
    return 'Extreme';
  };

  const getUVIColor = (uvi: number) => {
    if (uvi <= 2) return 'bg-green-500';
    if (uvi <= 5) return 'bg-yellow-500';
    if (uvi <= 7) return 'bg-orange-500';
    if (uvi <= 10) return 'bg-red-500';
    return 'bg-purple-500';
  };

  const tempUnit = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'm/s' : 'mph';

  return (
    <div className={`min-h-screen py-8 px-4 transition-colors ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600'
    }`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-4 mb-4">
            <h1 className={`text-5xl font-bold ${theme === 'dark' ? 'text-white' : 'text-white'} mb-2`}>
              Weather Report
            </h1>
            <button
              onClick={toggleTheme}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                theme === 'dark' 
                  ? 'bg-yellow-400 text-gray-900 hover:bg-yellow-300' 
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
          <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-blue-100'}`}>
            Get real-time weather information for any city
          </p>
        </div>

        {/* Favorites Bar */}
        {favorites.length > 0 && (
          <div className="mb-6">
            <button
              onClick={() => setShowFavorites(!showFavorites)}
              className={`mb-3 px-4 py-2 rounded-full font-medium ${
                theme === 'dark' 
                  ? 'bg-gray-700 text-white hover:bg-gray-600' 
                  : 'bg-white/90 text-blue-600 hover:bg-white'
              }`}
            >
              ⭐ Favorites ({favorites.length})
            </button>
            {showFavorites && (
              <div className="flex flex-wrap gap-2">
                {favorites.map((fav, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCity(fav.name);
                      fetchWeather(fav.name);
                    }}
                    className={`px-4 py-2 rounded-full font-medium transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 text-white hover:bg-gray-600'
                        : 'bg-white/90 text-blue-600 hover:bg-white'
                    }`}
                  >
                    {fav.name}, {fav.country}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-2 max-w-2xl mx-auto">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city name..."
              list="history-list"
              className={`flex-1 px-6 py-4 rounded-full text-lg focus:outline-none focus:ring-4 shadow-lg ${
                theme === 'dark'
                  ? 'bg-gray-700 text-white focus:ring-gray-500 placeholder-gray-400'
                  : 'bg-white text-gray-900 focus:ring-blue-300'
              }`}
            />
            <datalist id="history-list">
              {history.map((item, idx) => (
                <option key={idx} value={item.name} />
              ))}
            </datalist>
            <button
              type="button"
              onClick={getCurrentLocation}
              disabled={loading}
              className={`px-6 py-4 rounded-full font-semibold shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                theme === 'dark'
                  ? 'bg-gray-700 text-white hover:bg-gray-600'
                  : 'bg-white text-blue-600 hover:bg-blue-50'
              }`}
              title="Use current location"
            >
              📍
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-8 py-4 rounded-full font-semibold shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                theme === 'dark'
                  ? 'bg-blue-600 text-white hover:bg-blue-500'
                  : 'bg-white text-blue-600 hover:bg-blue-50 focus:ring-4 focus:ring-blue-300'
              }`}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className={`max-w-2xl mx-auto mb-6 px-6 py-4 rounded-2xl shadow-lg ${
            theme === 'dark' ? 'bg-red-600' : 'bg-red-500'
          } text-white`}>
            <p className="text-center font-medium">{error}</p>
          </div>
        )}

        {/* Weather Display */}
        {weather && (
          <div className="space-y-6">
            {/* Demo Notice */}
            {weather.isDemo && (
              <div className={`px-6 py-4 rounded-2xl shadow-lg ${
                theme === 'dark' ? 'bg-yellow-600' : 'bg-yellow-500'
              } text-white`}>
                <p className="text-center font-medium">
                  📌 Demo Mode: Showing sample data. Get a free API key from{' '}
                  <a
                    href="https://openweathermap.org/api"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold"
                  >
                    OpenWeatherMap
                  </a>{' '}
                  and add it to .env.local as OPENWEATHER_API_KEY for real weather data.
                </p>
              </div>
            )}

            {/* Weather Alerts */}
            {weather.alerts && weather.alerts.length > 0 && (
              <div className={`px-6 py-4 rounded-2xl shadow-lg ${
                theme === 'dark' ? 'bg-red-600' : 'bg-red-500'
              } text-white`}>
                <h3 className="font-bold text-lg mb-2">⚠️ Weather Alerts</h3>
                {weather.alerts.map((alert, idx) => (
                  <div key={idx} className="mb-2">
                    <p className="font-semibold">{alert.event}</p>
                    <p className="text-sm opacity-90">{alert.description}</p>
                  </div>
                ))}
              </div>
            )}
            
            {/* Current Weather Card */}
            <div className={`backdrop-blur rounded-3xl shadow-2xl p-8 ${
              theme === 'dark' ? 'bg-gray-800/95' : 'bg-white/95'
            }`}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                    {weather.current.name}, {weather.current.sys.country}
                  </h2>
                  <p className={`text-lg mt-1 capitalize ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    {weather.current.weather[0].description}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={toggleFavorite}
                    className={`px-4 py-2 rounded-full font-medium transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 text-white hover:bg-gray-600'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    {isFavorited ? '⭐' : '☆'}
                  </button>
                  <button
                    onClick={toggleUnits}
                    className={`px-4 py-2 rounded-full font-medium transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 text-white hover:bg-gray-600'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    {units === 'metric' ? '°F' : '°C'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <img
                    src={getWeatherIcon(weather.current.weather[0].icon)}
                    alt={weather.current.weather[0].description}
                    className="w-32 h-32"
                  />
                  <div>
                    <div className={`text-7xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                      {Math.round(weather.current.main.temp)}{tempUnit}
                    </div>
                    <p className={`text-lg mt-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      Feels like {Math.round(weather.current.main.feels_like)}{tempUnit}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Humidity</p>
                    <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {weather.current.main.humidity}%
                    </p>
                  </div>
                  <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Wind Speed</p>
                    <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {Math.round(weather.current.wind.speed)} {speedUnit}
                    </p>
                  </div>
                  <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Pressure</p>
                    <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {weather.current.main.pressure} hPa
                    </p>
                  </div>
                  <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Visibility</p>
                    <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {weather.current.visibility ? (weather.current.visibility / 1000).toFixed(1) : 'N/A'} km
                    </p>
                  </div>
                </div>
              </div>

              {/* Additional Info Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {weather.current.sys.sunrise && (
                  <div className={`rounded-2xl p-4 text-center ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Sunrise</p>
                    <p className={`text-lg font-bold mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {formatTime(weather.current.sys.sunrise)}
                    </p>
                  </div>
                )}
                {weather.current.sys.sunset && (
                  <div className={`rounded-2xl p-4 text-center ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Sunset</p>
                    <p className={`text-lg font-bold mt-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {formatTime(weather.current.sys.sunset)}
                    </p>
                  </div>
                )}
                {weather.uvi !== null && weather.uvi !== undefined && (
                  <div className={`rounded-2xl p-4 text-center ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>UV Index</p>
                    <div className="flex items-center justify-center gap-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-white text-xs ${getUVIColor(weather.uvi)}`}>
                        {getUVILabel(weather.uvi)}
                      </span>
                      <p className={`text-lg font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {weather.uvi.toFixed(1)}
                      </p>
                    </div>
                  </div>
                )}
                {airQuality && (
                  <div className={`rounded-2xl p-4 text-center ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Air Quality</p>
                    <div className="flex items-center justify-center gap-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-white text-xs ${getAQIColor(airQuality.list[0].main.aqi)}`}>
                        {getAQILabel(airQuality.list[0].main.aqi)}
                      </span>
                      <p className={`text-lg font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {airQuality.list[0].main.aqi}/5
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tabs for Different Views */}
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setActiveTab('current')}
                className={`px-6 py-3 rounded-full font-semibold transition-colors ${
                  activeTab === 'current'
                    ? theme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-blue-600'
                    : theme === 'dark'
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-white/50 text-blue-600 hover:bg-white/80'
                }`}
              >
                Current
              </button>
              {weather.hourly && (
                <button
                  onClick={() => setActiveTab('hourly')}
                  className={`px-6 py-3 rounded-full font-semibold transition-colors ${
                    activeTab === 'hourly'
                      ? theme === 'dark'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-blue-600'
                      : theme === 'dark'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-white/50 text-blue-600 hover:bg-white/80'
                  }`}
                >
                  Hourly
                </button>
              )}
              {weather.forecast && (
                <button
                  onClick={() => setActiveTab('forecast')}
                  className={`px-6 py-3 rounded-full font-semibold transition-colors ${
                    activeTab === 'forecast'
                      ? theme === 'dark'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-blue-600'
                      : theme === 'dark'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-white/50 text-blue-600 hover:bg-white/80'
                  }`}
                >
                  5-Day Forecast
                </button>
              )}
            </div>

            {/* Hourly Forecast */}
            {activeTab === 'hourly' && weather.hourly && weather.hourly.length > 0 && (
              <div className={`backdrop-blur rounded-3xl shadow-2xl p-8 ${
                theme === 'dark' ? 'bg-gray-800/95' : 'bg-white/95'
              }`}>
                <h3 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  24-Hour Forecast
                </h3>
                <div className="overflow-x-auto">
                  <div className="flex gap-4 pb-4">
                    {weather.hourly.map((hour, index) => (
                      <div
                        key={index}
                        className={`flex-shrink-0 w-24 rounded-2xl p-4 text-center ${
                          theme === 'dark' ? 'bg-gray-700' : 'bg-gradient-to-br from-blue-50 to-blue-100'
                        }`}
                      >
                        <p className={`font-semibold text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {formatTime(hour.dt)}
                        </p>
                        <img
                          src={getWeatherIcon(hour.weather[0].icon)}
                          alt={hour.weather[0].description}
                          className="w-12 h-12 mx-auto"
                        />
                        <p className={`text-xl font-bold mt-1 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                          {Math.round(hour.temp)}{tempUnit}
                        </p>
                        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          💧 {Math.round(hour.pop * 100)}%
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5-Day Forecast */}
            {weather.forecast && weather.forecast.length > 0 && (
              <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">5-Day Forecast</h3>
                <div className="grid grid-cols-5 gap-4">
                  {weather.forecast.map((day, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 text-center hover:shadow-lg transition-shadow"
                    >
                      <p className="font-semibold text-gray-700 mb-2">
                        {formatDate(day.dt)}
                      </p>
                      <img
                        src={getWeatherIcon(day.weather[0].icon)}
                        alt={day.weather[0].description}
                        className="w-16 h-16 mx-auto"
                      />
                      <p className="text-2xl font-bold text-gray-800 mt-2">
                        {Math.round(day.main.temp)}{tempUnit}
                      </p>
                      <p className="text-sm text-gray-600 mt-1 capitalize">
                        {day.weather[0].description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Initial State */}
        {!weather && !error && !loading && (
          <div className="text-center text-white mt-16">
            <div className="text-6xl mb-4">🌤️</div>
            <p className="text-xl">Enter a city name to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
