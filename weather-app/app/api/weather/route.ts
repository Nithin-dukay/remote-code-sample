import { NextRequest, NextResponse } from 'next/server';

// Mock data for demonstration when API key is not available
const getMockWeatherData = (city: string, units: string) => {
  const isCelsius = units === 'metric';
  const temp = isCelsius ? 15 : 59;
  const feelsLike = isCelsius ? 13 : 55;
  
  return {
    current: {
      name: city,
      sys: { country: 'GB' },
      main: {
        temp: temp,
        feels_like: feelsLike,
        humidity: 72,
        pressure: 1013,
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
      },
    },
    forecast: [
      {
        dt: Date.now() / 1000 + 86400,
        main: { temp: temp + 2 },
        weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
      },
      {
        dt: Date.now() / 1000 + 172800,
        main: { temp: temp + 1 },
        weather: [{ main: 'Clouds', description: 'few clouds', icon: '02d' }],
      },
      {
        dt: Date.now() / 1000 + 259200,
        main: { temp: temp - 1 },
        weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }],
      },
      {
        dt: Date.now() / 1000 + 345600,
        main: { temp: temp + 3 },
        weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
      },
      {
        dt: Date.now() / 1000 + 432000,
        main: { temp: temp },
        weather: [{ main: 'Clouds', description: 'broken clouds', icon: '04d' }],
      },
    ],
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

    return NextResponse.json({
      current: currentWeather,
      forecast: forecast,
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
