import { NextRequest, NextResponse } from 'next/server';

// Mock data for demonstration when API key is not available
const getMockWeatherData = (city: string, units: string) => {
  const isCelsius = units === 'metric';
  const temp = isCelsius ? 15 : 59;
  const feelsLike = isCelsius ? 13 : 55;
  const now = Date.now() / 1000;
  
  return {
    current: {
      name: city,
      sys: { 
        country: 'GB',
        sunrise: now - 3600,
        sunset: now + 7200,
      },
      coord: {
        lat: 51.5074,
        lon: -0.1278,
      },
      main: {
        temp: temp,
        feels_like: feelsLike,
        humidity: 72,
        pressure: 1013,
        temp_min: temp - 2,
        temp_max: temp + 3,
      },
      weather: [
        {
          main: 'Clouds',
          description: 'scattered clouds',
          icon: '03d',
        },
      ],
      wind: {
        speed: isCelsius ? 4.5 : 10,
        deg: 180,
      },
      clouds: {
        all: 40,
      },
      visibility: 10000,
      dt: now,
    },
    forecast: [
      {
        dt: now + 86400,
        main: { temp: temp + 2, temp_min: temp, temp_max: temp + 4 },
        weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
      },
      {
        dt: now + 172800,
        main: { temp: temp + 1, temp_min: temp - 1, temp_max: temp + 3 },
        weather: [{ main: 'Clouds', description: 'few clouds', icon: '02d' }],
      },
      {
        dt: now + 259200,
        main: { temp: temp - 1, temp_min: temp - 3, temp_max: temp + 1 },
        weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }],
      },
      {
        dt: now + 345600,
        main: { temp: temp + 3, temp_min: temp + 1, temp_max: temp + 5 },
        weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
      },
      {
        dt: now + 432000,
        main: { temp: temp, temp_min: temp - 2, temp_max: temp + 2 },
        weather: [{ main: 'Clouds', description: 'broken clouds', icon: '04d' }],
      },
    ],
    hourly: Array.from({ length: 24 }, (_, i) => ({
      dt: now + (i * 3600),
      temp: temp + Math.sin(i / 4) * 3,
      feels_like: feelsLike + Math.sin(i / 4) * 3,
      weather: [
        {
          main: i % 6 === 0 ? 'Rain' : i % 3 === 0 ? 'Clouds' : 'Clear',
          description: i % 6 === 0 ? 'light rain' : i % 3 === 0 ? 'few clouds' : 'clear sky',
          icon: i % 6 === 0 ? '10d' : i % 3 === 0 ? '02d' : '01d',
        },
      ],
      pop: i % 6 === 0 ? 0.6 : 0.1,
      humidity: 70 + (i % 10),
      wind_speed: isCelsius ? 4 + (i % 3) : 9 + (i % 3),
    })),
    uvi: 5.2,
    alerts: [],
  };
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const city = searchParams.get('city');
  const units = searchParams.get('units') || 'metric';

  if (!city) {
    return NextResponse.json(
      { error: 'City parameter is required' },
      { status: 400 }
    );
  }

  const API_KEY = process.env.OPENWEATHER_API_KEY;
  
  // If no API key is set, return mock data with a notice
  if (!API_KEY || API_KEY === 'demo') {
    console.log('Using mock weather data - Set OPENWEATHER_API_KEY for real data');
    return NextResponse.json({
      ...getMockWeatherData(city, units),
      isDemo: true,
    });
  }
  
  try {
    // Fetch current weather
    const currentWeatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${units}&appid=${API_KEY}`
    );

    if (!currentWeatherResponse.ok) {
      if (currentWeatherResponse.status === 404) {
        return NextResponse.json(
          { error: 'City not found' },
          { status: 404 }
        );
      }
      if (currentWeatherResponse.status === 401) {
        console.log('Invalid API key - Using mock data');
        return NextResponse.json({
          ...getMockWeatherData(city, units),
          isDemo: true,
        });
      }
      throw new Error('Failed to fetch weather data');
    }

    const currentWeather = await currentWeatherResponse.json();
    const { lat, lon } = currentWeather.coord;

    // Fetch 5-day forecast
    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=${units}&appid=${API_KEY}`
    );

    let forecast = null;
    if (forecastResponse.ok) {
      const forecastData = await forecastResponse.json();
      // Get one forecast per day (every 8th item = 24 hours)
      forecast = forecastData.list.filter((_: any, index: number) => index % 8 === 0).slice(0, 5);
    }

    // Fetch One Call API for hourly, UV index, and alerts
    const oneCallResponse = await fetch(
      `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&units=${units}&exclude=minutely,daily&appid=${API_KEY}`
    );

    let hourly = null;
    let uvi = null;
    let alerts = [];

    if (oneCallResponse.ok) {
      const oneCallData = await oneCallResponse.json();
      hourly = oneCallData.hourly?.slice(0, 24) || null;
      uvi = oneCallData.current?.uvi || null;
      alerts = oneCallData.alerts || [];
    }

    return NextResponse.json({
      current: currentWeather,
      forecast: forecast,
      hourly: hourly,
      uvi: uvi,
      alerts: alerts,
      isDemo: false,
    });
  } catch (error) {
    console.error('Weather API error:', error);
    // Fallback to mock data on error
    return NextResponse.json({
      ...getMockWeatherData(city, units),
      isDemo: true,
    });
  }
}
