import { NextResponse } from 'next/server';

const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  const city = searchParams.get('city');

  if (!API_KEY) {
    return NextResponse.json({ error: 'OpenWeather API key not configured' }, { status: 500 });
  }

  try {
    let url = '';
    if (lat && lon) {
      url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    } else if (city) {
      url = `${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`;
    } else {
      return NextResponse.json({ error: 'Missing location parameters' }, { status: 400 });
    }

    const res = await fetch(url, { next: { revalidate: 900 } }); // Cache for 15 mins
    if (!res.ok) {
      throw new Error(`OpenWeather API error: ${res.statusText}`);
    }
    const data = await res.json();

    // Also fetch forecast for rainfall estimation if needed, but for now current weather
    // We might need forecast for "annual rainfall" estimation or just use current rain volume
    // Current weather 'rain' object gives rain in last 1h or 3h.
    // For annual rainfall, we'd ideally need a climate API, but OpenWeather Free is limited.
    // We will estimate or use a mock multiplier for now if real data isn't available.

    // Simple estimation: (Rain last 3h * 8 * 365) / 10 ? No, that's bad.
    // We'll just return the raw data and handle estimation in frontend/lib.

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
