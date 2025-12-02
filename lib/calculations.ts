import { SiteProfile, SoilData, WeatherData } from './types';

// Normalize a value to a 0-100 scale based on an optimal range
function normalize(value: number, min: number, max: number, optimalMin: number, optimalMax: number): number {
  if (value >= optimalMin && value <= optimalMax) return 100;

  if (value < optimalMin) {
    // Scale from min to optimalMin
    if (value <= min) return 0;
    return ((value - min) / (optimalMin - min)) * 100;
  } else {
    // Scale from optimalMax to max
    if (value >= max) return 0;
    return ((max - value) / (max - optimalMax)) * 100;
  }
}

export function calculateSiteProfile(
  location: { lat: number; lng: number; name?: string },
  weather: WeatherData,
  soil: SoilData
): SiteProfile {
  // Define general optimal ranges for forest growth (these are approximations)
  // pH: 5.5 - 7.5 is generally good
  const phScore = normalize(soil.ph, 3.0, 9.0, 5.5, 7.5);

  // Temp: 10 - 30 C is generally good for many species
  const tempScore = normalize(weather.temp, -10, 45, 10, 30);

  // Rainfall: 500 - 2000 mm is generally good
  const rainfallScore = normalize(weather.rainfall, 0, 3000, 500, 2000);

  // Organic Carbon: > 10 g/kg is good, > 20 is excellent
  // Scale 0-50, optimal 20-50
  const carbonScore = normalize(soil.organicCarbon, 0, 100, 20, 100);

  // Weighted average
  const suitabilityScore = (phScore * 0.3) + (tempScore * 0.3) + (rainfallScore * 0.3) + (carbonScore * 0.1);

  return {
    location,
    weather,
    soil,
    suitabilityScore: Math.round(suitabilityScore),
    breakdown: {
      phScore: Math.round(phScore),
      tempScore: Math.round(tempScore),
      rainfallScore: Math.round(rainfallScore),
      carbonScore: Math.round(carbonScore)
    }
  };
}
