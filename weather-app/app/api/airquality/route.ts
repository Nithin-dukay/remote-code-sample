import { NextRequest, NextResponse } from 'next/server';

const getMockAirQualityData = () => {
  return {
    list: [
      {
        main: {
          aqi: 2, // 1-5 scale (1=Good, 5=Very Poor)
        },
        components: {
          co: 230.31,
          no: 0.01,
          no2: 14.58,
          o3: 68.66,
          so2: 0.52,
          pm2_5: 8.59,
          pm10: 10.43,
          nh3: 0.71,
        },
      },
    ],
  };
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  if (!lat || !lon) {
    return NextResponse.json(
      { error: 'Latitude and longitude parameters are required' },
      { status: 400 }
    );
  }

  const API_KEY = process.env.OPENWEATHER_API_KEY;

  if (!API_KEY || API_KEY === 'demo') {
    return NextResponse.json({
      ...getMockAirQualityData(),
      isDemo: true,
    });
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json({
          ...getMockAirQualityData(),
          isDemo: true,
        });
      }
      throw new Error('Failed to fetch air quality data');
    }

    const data = await response.json();
    return NextResponse.json({
      ...data,
      isDemo: false,
    });
  } catch (error) {
    console.error('Air Quality API error:', error);
    return NextResponse.json({
      ...getMockAirQualityData(),
      isDemo: true,
    });
  }
}
