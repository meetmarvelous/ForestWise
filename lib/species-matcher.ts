import { Species, SiteProfile } from './types';
import speciesData from '../public/species.json';

export interface ScoredSpecies extends Species {
  matchScore: number;
  matchReasons: string[];
}

export function getRecommendedSpecies(site: SiteProfile): ScoredSpecies[] {
  const allSpecies = speciesData as Species[];

  return allSpecies.map(species => {
    let score = 0;
    const reasons: string[] = [];

    // pH Match (30 points)
    const ph = site.soil.ph;
    if (ph >= species.requirements.ph.min && ph <= species.requirements.ph.max) {
      score += 30;
      reasons.push('Ideal pH');
    } else if (ph >= species.requirements.ph.min - 0.5 && ph <= species.requirements.ph.max + 0.5) {
      score += 15;
      reasons.push('Acceptable pH');
    }

    // Temp Match (30 points)
    const temp = site.weather.temp;
    if (temp >= species.requirements.temperature.min && temp <= species.requirements.temperature.max) {
      score += 30;
      reasons.push('Ideal Temperature');
    } else if (temp >= species.requirements.temperature.min - 5 && temp <= species.requirements.temperature.max + 5) {
      score += 15;
      reasons.push('Acceptable Temperature');
    }

    // Rainfall Match (30 points)
    const rain = site.weather.rainfall;
    if (rain >= species.requirements.rainfall.min && rain <= species.requirements.rainfall.max) {
      score += 30;
      reasons.push('Ideal Rainfall');
    } else if (rain >= species.requirements.rainfall.min - 200 && rain <= species.requirements.rainfall.max + 200) {
      score += 15;
      reasons.push('Acceptable Rainfall');
    }

    // Bonus for exact texture match (10 points) - simplified
    score += 10;

    return { ...species, matchScore: score, matchReasons: reasons };
  })
    .filter(s => s.matchScore >= 40) // Return anything with at least some suitability
    .sort((a, b) => b.matchScore - a.matchScore);
}

export function getAllSpecies(): Species[] {
  return speciesData as Species[];
}
