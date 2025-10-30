'use client';

import { useState } from 'react';

interface WeatherData {
  current: {
    name: string;
    sys: {
      country: string;
    };
    main: {
      temp: number;
      feels_like: number;
      humidity: number;
      pressure: number;
    };
    weather: Array<{
      main: string;
      description: string;
      icon: string;
    }>;
    wind: {
      speed: number;
    };
  };
  forecast: Array<{
    dt: number;
    main: {
      temp: number;
    };
    weather: Array<{
      main: string;
      description: string;
      icon: string;
    }>;
  }> | null;
  isDemo?: boolean;
}

export default function Home() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');

  const fetchWeather = async (searchCity: string) => {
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

      setWeather(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setWeather(null);
    } finally {
      setLoading(false);
    }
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

  const tempUnit = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'm/s' : 'mph';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">Weather Report</h1>
          <p className="text-blue-100 text-lg">Get real-time weather information for any city</p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-2 max-w-2xl mx-auto">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city name..."
              className="flex-1 px-6 py-4 rounded-full text-lg focus:outline-none focus:ring-4 focus:ring-blue-300 shadow-lg"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-white text-blue-600 rounded-full font-semibold hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-blue-300 shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-500 text-white px-6 py-4 rounded-2xl shadow-lg">
            <p className="text-center font-medium">{error}</p>
          </div>
        )}

        {/* Weather Display */}
        {weather && (
          <div className="space-y-6">
            {/* Demo Notice */}
            {weather.isDemo && (
              <div className="bg-yellow-500 text-white px-6 py-4 rounded-2xl shadow-lg">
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
            
            {/* Current Weather Card */}
            <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-4xl font-bold text-gray-800">
                    {weather.current.name}, {weather.current.sys.country}
                  </h2>
                  <p className="text-gray-600 text-lg mt-1 capitalize">
                    {weather.current.weather[0].description}
                  </p>
                </div>
                <button
                  onClick={toggleUnits}
                  className="px-4 py-2 bg-blue-500 text-white rounded-full font-medium hover:bg-blue-600 transition-colors"
                >
                  {units === 'metric' ? '°F' : '°C'}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <img
                    src={getWeatherIcon(weather.current.weather[0].icon)}
                    alt={weather.current.weather[0].description}
                    className="w-32 h-32"
                  />
                  <div>
                    <div className="text-7xl font-bold text-gray-800">
                      {Math.round(weather.current.main.temp)}{tempUnit}
                    </div>
                    <p className="text-gray-600 text-lg mt-2">
                      Feels like {Math.round(weather.current.main.feels_like)}{tempUnit}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 text-center">
                  <div className="bg-blue-50 rounded-2xl p-4">
                    <p className="text-gray-600 text-sm font-medium">Humidity</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {weather.current.main.humidity}%
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-2xl p-4">
                    <p className="text-gray-600 text-sm font-medium">Wind Speed</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {Math.round(weather.current.wind.speed)} {speedUnit}
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-2xl p-4">
                    <p className="text-gray-600 text-sm font-medium">Pressure</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {weather.current.main.pressure} hPa
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-2xl p-4">
                    <p className="text-gray-600 text-sm font-medium">Condition</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {weather.current.weather[0].main}
                    </p>
                  </div>
                </div>
              </div>
            </div>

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
