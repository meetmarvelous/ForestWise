'use client';

import { useState } from 'react';
import LocationInput from './components/features/LocationInput';
import RadarChart from './components/features/RadarChart';
import SpeciesList from './components/features/SpeciesList';
import ChatAssistant from './components/features/ChatAssistant';
import { calculateSiteProfile } from '@/lib/calculations';
import { getRecommendedSpecies, ScoredSpecies, getAllSpecies } from '@/lib/species-matcher';
import { SiteProfile, Species } from '@/lib/types';

export default function Home() {
  const [siteProfile, setSiteProfile] = useState<SiteProfile | null>(null);
  const [recommendedSpecies, setRecommendedSpecies] = useState<ScoredSpecies[]>([]);
  const [allSpeciesMode, setAllSpeciesMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLocationSelect = async (lat: number, lon: number, name: string) => {
    setLoading(true);
    setError(null);
    setAllSpeciesMode(false);
    try {
      // Fetch Weather
      const weatherRes = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
      if (!weatherRes.ok) throw new Error('Failed to fetch weather data');
      const weatherDataRaw = await weatherRes.json();

      // Fetch Soil
      const soilRes = await fetch(`/api/soil?lat=${lat}&lon=${lon}`);
      if (!soilRes.ok) throw new Error('Failed to fetch soil data');
      const soilDataRaw = await soilRes.json();

      // Transform Data
      const weather = {
        temp: weatherDataRaw.main.temp,
        rainfall: weatherDataRaw.rain ? (weatherDataRaw.rain['1h'] || 0) * 24 * 365 : 800, // Estimate
        humidity: weatherDataRaw.main.humidity,
        description: weatherDataRaw.weather[0].description
      };

      // Soil: SoilGrids returns layers. We need to parse.
      const findLayer = (prop: string) => soilDataRaw.properties?.layers?.find((l: any) => l.name === prop);
      const phLayer = findLayer('phh2o');
      const socLayer = findLayer('soc');

      // Values are often scaled. pH is x10. SOC is x10 dg/kg (so g/kg).
      const phVal = phLayer ? phLayer.depths[0].values.mean / 10 : 6.5;
      const socVal = socLayer ? socLayer.depths[0].values.mean / 10 : 20;

      const soil = {
        ph: phVal,
        organicCarbon: socVal
      };

      // Calculate profile
      const profile = calculateSiteProfile({ lat, lng: lon, name }, weather, soil);
      setSiteProfile(profile);

      // Get recommendations
      const species = getRecommendedSpecies(profile);
      setRecommendedSpecies(species);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while analyzing the location.');
    } finally {
      setLoading(false);
    }
  };

  const handleBrowseAll = () => {
    setAllSpeciesMode(true);
    const all = getAllSpecies().map(s => ({
      ...s,
      matchScore: 0,
      matchReasons: []
    }));
    setRecommendedSpecies(all);
    // Keep site profile if it exists, otherwise null
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 relative">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-green-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-green-600 p-2 rounded-lg">
              <span className="text-white font-bold text-xl">FW</span>
            </div>
            <h1 className="text-2xl font-bold text-green-900">ForestWise</h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-green-700">About</a>
            <a href="#" className="hover:text-green-700">Methodology</a>
            <a href="#" className="hover:text-green-700">Contribute</a>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 pb-24">

        {/* Hero / Search Section */}
        <section className="text-center space-y-6 py-12">
          <h2 className="text-4xl md:text-5xl font-bold text-green-900 tracking-tight">
            Restore Nature, <br />
            <span className="text-green-600">One Tree at a Time</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get science-backed reforestation advice based on your local soil and weather conditions.
            Free, open-source, and accessible to everyone.
          </p>

          <div className="max-w-md mx-auto relative z-0">
            <LocationInput onLocationSelect={handleLocationSelect} />
          </div>

          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={handleBrowseAll}
              className="text-sm text-green-700 underline hover:text-green-800"
            >
              Or Browse All Species
            </button>
          </div>
        </section>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg max-w-2xl mx-auto">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Analyzing environmental data...</p>
          </div>
        )}

        {/* Main Dashboard Grid */}
        {!loading && (siteProfile || allSpeciesMode) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Left Column: Environmental Data (Only if site profile exists) */}
            <div className="space-y-6">
              {siteProfile ? (
                <>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Site Profile</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                        <span className="text-gray-600">Location</span>
                        <span className="font-medium text-green-900">{siteProfile.location.name}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <div className="text-xs text-blue-600 mb-1">Rainfall</div>
                          <div className="font-bold text-blue-900">{siteProfile.weather.rainfall} mm</div>
                        </div>
                        <div className="p-3 bg-orange-50 rounded-lg">
                          <div className="text-xs text-orange-600 mb-1">Temperature</div>
                          <div className="font-bold text-orange-900">{siteProfile.weather.temp}°C</div>
                        </div>
                        <div className="p-3 bg-amber-50 rounded-lg">
                          <div className="text-xs text-amber-600 mb-1">Soil pH</div>
                          <div className="font-bold text-amber-900">{siteProfile.soil.ph}</div>
                        </div>
                        <div className="p-3 bg-emerald-50 rounded-lg">
                          <div className="text-xs text-emerald-600 mb-1">Suitability</div>
                          <div className="font-bold text-emerald-900">{siteProfile.suitabilityScore}/100</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Environmental Analysis</h3>
                    <RadarChart data={siteProfile.breakdown} />
                  </div>
                </>
              ) : (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Browsing Mode</h3>
                  <p className="text-gray-600 text-sm">
                    You are viewing the full species catalog. To get personalized recommendations, enter a location above.
                  </p>
                </div>
              )}
            </div>

            {/* Middle Column: Species Recommendations */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800">
                    {allSpeciesMode ? 'All Species Catalog' : 'Recommended Species'}
                  </h3>
                  <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full">
                    {recommendedSpecies.length} Found
                  </span>
                </div>
                <SpeciesList species={recommendedSpecies} />
              </div>
            </div>

          </div>
        )}
      </div>

      {/* AI Assistant - Always visible */}
      <div className="fixed bottom-6 right-6 z-50 w-full max-w-md pointer-events-none">
        <div className="pointer-events-auto shadow-2xl rounded-xl overflow-hidden">
          <ChatAssistant siteProfile={siteProfile || undefined} />
        </div>
      </div>
    </main>
  );
}
