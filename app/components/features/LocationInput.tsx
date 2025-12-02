'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

interface LocationInputProps {
  onLocationSelect: (lat: number, lon: number, name: string) => void;
}

export default function LocationInput({ onLocationSelect }: LocationInputProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      // Use OpenWeather Geocoding API (via our weather route or direct if key exposed? No, keep it server side or use direct client if key is public? 
      // Plan said "Location Input -> API Calls".
      // We'll use the weather route to fetch weather by city name, which implicitly geocodes.
      // But we need lat/lon for SoilGrids.
      // So we should probably add a geocoding endpoint or just use the weather endpoint to get coord first.

      const res = await fetch(`/api/weather?city=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error('Location not found');

      const data = await res.json();
      // OpenWeather returns coord: { lon, lat }
      if (data.coord) {
        onLocationSelect(data.coord.lat, data.coord.lon, data.name);
      }
    } catch (error) {
      console.error(error);
      alert('Could not find location');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSearch} className="flex gap-2 w-full max-w-md">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Enter city name..."
        className="flex-1 px-4 py-2 rounded-lg border border-green-700 bg-green-50 text-green-900 placeholder-green-700/50 focus:outline-none focus:ring-2 focus:ring-green-600"
      />
      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-50 flex items-center gap-2"
      >
        {loading ? '...' : <Search size={20} />}
      </button>
    </form>
  );
}
