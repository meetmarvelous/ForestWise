import { NextResponse } from 'next/server';

// SoilGrids REST API
// https://rest.isric.org/soilgrids/v2.0/classification/query?lon=...&lat=...
// Or properties query: https://rest.isric.org/soilgrids/v2.0/properties/query?lon=...&lat=...&property=phh2o&property=soc&depth=0-5cm

const BASE_URL = 'https://rest.isric.org/soilgrids/v2.0/properties/query';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  if (!lat || !lon) {
    return NextResponse.json({ error: 'Missing lat/lon parameters' }, { status: 400 });
  }

  try {
    // Fetch pH (phh2o) and Soil Organic Carbon (soc)
    // Depth: 0-30cm is most relevant for planting. SoilGrids uses intervals like 0-5, 5-15, 15-30.
    // We'll fetch 0-5cm and 5-15cm and average them.
    const url = `${BASE_URL}?lon=${lon}&lat=${lat}&property=phh2o&property=soc&depth=0-5cm&depth=5-15cm&value=mean`;

    const res = await fetch(url, { next: { revalidate: 3600 } }); // Cache for 1 hour
    if (!res.ok) {
      throw new Error(`SoilGrids API error: ${res.statusText}`);
    }
    const data = await res.json();

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
