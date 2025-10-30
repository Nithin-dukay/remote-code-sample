import { NextRequest, NextResponse } from 'next/server';

const getMockGeocodeData = () => {
  return [
    {
      name: 'Current Location',
      lat: 51.5074,
      lon: -0.1278,
      country: 'GB',
      state: 'England',
    },
  ];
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
    return NextResponse.json(getMockGeocodeData());
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`
    );

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json(getMockGeocodeData());
      }
      throw new Error('Failed to fetch geocode data');
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Geocode API error:', error);
    return NextResponse.json(getMockGeocodeData());
  }
}
