import React from 'react';
import { Star, MapPin, ExternalLink, Sparkles, Navigation, Quote, Globe } from 'lucide-react';
import { AIPlaceResult, Location } from '../types';

interface AIPlaceCardProps {
  key?: React.Key;
  place: AIPlaceResult;
  onSelectDestination: (loc: Location) => void;
  onSelectPickup?: (loc: Location) => void;
}

export function AIPlaceCard({ place, onSelectDestination, onSelectPickup }: AIPlaceCardProps) {
  const locationObj: Location = {
    id: place.id,
    name: place.name,
    address: place.address,
    coordinates: place.coordinates
  };

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    place.googleMapsQuery || `${place.name} ${place.address}`
  )}`;

  return (
    <div className="bg-[#18181E] hover:bg-[#1E1E26] transition-all border border-white/10 hover:border-indigo-500/40 rounded-2xl p-4 shadow-lg text-slate-100 flex flex-col space-y-3">
      {/* Header: Title, Category, Rating */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-base text-white tracking-tight truncate">{place.name}</h3>
            {place.category && (
              <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {place.category}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{place.address}</span>
          </div>
        </div>

        {/* Rating */}
        {place.rating !== undefined && (
          <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2 py-1 rounded-xl text-amber-300 text-xs font-bold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{place.rating.toFixed(1)}</span>
            {place.reviewCount && (
              <span className="text-[10px] text-amber-400/70 font-normal">({place.reviewCount})</span>
            )}
          </div>
        )}
      </div>

      {/* Description */}
      {place.description && (
        <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
          {place.description}
        </p>
      )}

      {/* Review Highlights */}
      {place.reviewHighlights && place.reviewHighlights.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>Live Review Highlights</span>
          </div>
          <div className="space-y-1">
            {place.reviewHighlights.map((highlight, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-300 bg-white/5 p-2 rounded-lg border border-white/5">
                <Quote className="w-3 h-3 text-indigo-400/80 shrink-0 mt-0.5" />
                <span className="italic text-[11px] text-slate-200">"{highlight}"</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grounding Citations & Google Maps Link */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 text-[11px]">
        <div className="flex items-center gap-1.5 text-slate-400 flex-wrap overflow-hidden">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 hover:bg-indigo-500/20 px-2 py-1 rounded-lg border border-indigo-500/20"
            title="Open in Google Maps"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Google Maps</span>
          </a>
          {place.sources && place.sources.length > 0 && place.sources[0]?.uri && (
            <a
              href={place.sources[0].uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors bg-white/5 hover:bg-white/10 px-2 py-1 rounded-lg truncate max-w-[130px]"
              title={place.sources[0].title || 'Grounding Source'}
            >
              <Globe className="w-3 h-3 shrink-0 text-slate-400" />
              <span className="truncate">{place.sources[0].title || 'Web Info'}</span>
            </a>
          )}
        </div>
        <span className="text-[10px] text-slate-500">Google Grounded</span>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        {onSelectPickup && (
          <button
            type="button"
            onClick={() => onSelectPickup(locationObj)}
            className="flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white text-xs font-semibold py-2.5 px-3 rounded-xl border border-white/10 transition-all cursor-pointer"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <span>Pickup Here</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onSelectDestination(locationObj)}
          className={`flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all cursor-pointer ${
            onSelectPickup ? '' : 'col-span-2'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Ride Here</span>
        </button>
      </div>
    </div>
  );
}
