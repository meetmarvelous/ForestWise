export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  description: string;
  requirements: {
    ph: { min: number; max: number };
    rainfall: { min: number; max: number }; // mm per year
    temperature: { min: number; max: number }; // Celsius
    soilTexture: string[]; // e.g., "loam", "sandy", "clay"
  };
  plantingGuide: string;
  imageUrl?: string;
}

export interface WeatherData {
  temp: number;
  rainfall: number; // mm (estimated from recent data or forecast)
  humidity: number;
  description: string;
}

export interface SoilData {
  ph: number;
  organicCarbon: number; // g/kg
  nitrogen?: number;
  texture?: string;
}

export interface SiteProfile {
  location: { lat: number; lng: number; name?: string };
  weather: WeatherData;
  soil: SoilData;
  suitabilityScore: number; // 0-100
  breakdown: {
    phScore: number;
    tempScore: number;
    rainfallScore: number;
    carbonScore: number;
  };
}
