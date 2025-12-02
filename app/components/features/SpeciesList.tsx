'use client';

import { ScoredSpecies } from '@/lib/species-matcher';

interface SpeciesListProps {
  species: ScoredSpecies[];
}

export default function SpeciesList({ species }: SpeciesListProps) {
  if (species.length === 0) {
    return (
      <div className="text-center p-8 bg-gray-50 rounded-xl border border-dashed border-gray-300">
        <p className="text-gray-500">No matching species found for this location.</p>
        <p className="text-sm text-gray-400 mt-2">Try checking the "Browse All Species" section.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {species.map((s) => (
        <div key={s.id} className="bg-white rounded-xl shadow-sm border border-green-100 overflow-hidden hover:shadow-md transition-shadow">
          {s.imageUrl && (
            <div className="h-40 bg-gray-200 relative">
              <img src={s.imageUrl} alt={s.commonName} className="w-full h-full object-cover" />
              {s.matchScore !== undefined && (
                <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded-full text-xs font-bold text-green-800 shadow-sm">
                  {s.matchScore}% Match
                </div>
              )}
            </div>
          )}
          <div className="p-4">
            <h3 className="font-bold text-lg text-green-900">{s.commonName}</h3>
            <p className="text-sm text-green-700 italic mb-2">{s.scientificName}</p>
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{s.description}</p>

            {s.matchReasons && s.matchReasons.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {s.matchReasons.map((reason, i) => (
                  <span key={i} className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded-full border border-green-100">
                    {reason}
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-1 text-xs text-gray-500">
              <div className="flex justify-between">
                <span>pH Range:</span>
                <span className="font-medium">{s.requirements.ph.min} - {s.requirements.ph.max}</span>
              </div>
              <div className="flex justify-between">
                <span>Rainfall:</span>
                <span className="font-medium">{s.requirements.rainfall.min} - {s.requirements.rainfall.max} mm</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
