import React, { useState, useEffect, useMemo, useRef } from 'react';
import Map, { NavigationControl, Marker } from 'react-map-gl/maplibre';
import * as maplibregl from 'maplibre-gl';
import maplibreglWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { 
  Layers, 
  MapPin, 
  RefreshCw, 
  KeyRound, 
  CheckCircle2, 
  AlertTriangle, 
  Search, 
  X, 
  Navigation, 
  HeartPulse, 
  Hotel, 
  Utensils, 
  ShoppingBag, 
  Fuel, 
  Compass, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  MapPinned,
  ExternalLink,
  Car,
  Building2
} from 'lucide-react';
import { 
  getCartoApiKey, 
  isCartoKeyConfigured, 
  getCartoRasterTiles, 
  CARTO_ATTRIBUTION, 
  DEFAULT_MAP_CENTER,
  CARTO_BASEMAPS_API_KEY_PLACEHOLDER 
} from '../config/mapConfig';
import { KATHMANDU_POIS, POI_CATEGORIES, MapPOI, POICategory } from '../data/kathmanduPOIs';
import { Location } from '../types';

// Explicitly register worker URL for Vite to avoid worker 404 in pre-bundled environments
const setWorker = (maplibregl as any).setWorkerUrl || (maplibregl as any).default?.setWorkerUrl;
if (typeof window !== 'undefined' && typeof setWorker === 'function') {
  try {
    setWorker(maplibreglWorkerUrl || '/maplibre-gl-worker.mjs');
  } catch (err) {
    console.warn('Failed to set MapLibre worker URL:', err);
  }
}

interface MapPlaceholderProps {
  children?: React.ReactNode;
  interactiveElements?: React.ReactNode;
  center?: { lat: number; lng: number };
  controlsClassName?: string;
  onSelectPlace?: (place: Location, mode: 'pickup' | 'dropoff') => void;
}

type MapMode = 'carto-dark' | 'carto-voyager' | 'carto-positron' | 'satellite' | 'osm';

// Category color theme helper
const CATEGORY_STYLES: Record<POICategory, { 
  bg: string; 
  border: string; 
  text: string; 
  glow: string; 
  badgeBg: string;
}> = {
  medical: {
    bg: 'bg-rose-600',
    border: 'border-rose-400',
    text: 'text-rose-400',
    glow: 'shadow-[0_0_15px_rgba(244,63,94,0.6)]',
    badgeBg: 'bg-rose-950/80 border-rose-500/30 text-rose-300'
  },
  lodging: {
    bg: 'bg-amber-600',
    border: 'border-amber-400',
    text: 'text-amber-400',
    glow: 'shadow-[0_0_15px_rgba(245,158,11,0.6)]',
    badgeBg: 'bg-amber-950/80 border-amber-500/30 text-amber-300'
  },
  dining: {
    bg: 'bg-emerald-600',
    border: 'border-emerald-400',
    text: 'text-emerald-400',
    glow: 'shadow-[0_0_15px_rgba(16,185,129,0.6)]',
    badgeBg: 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300'
  },
  shopping: {
    bg: 'bg-sky-600',
    border: 'border-sky-400',
    text: 'text-sky-400',
    glow: 'shadow-[0_0_15px_rgba(14,165,233,0.6)]',
    badgeBg: 'bg-sky-950/80 border-sky-500/30 text-sky-300'
  },
  transport: {
    bg: 'bg-cyan-600',
    border: 'border-cyan-400',
    text: 'text-cyan-400',
    glow: 'shadow-[0_0_15px_rgba(6,182,212,0.6)]',
    badgeBg: 'bg-cyan-950/80 border-cyan-500/30 text-cyan-300'
  },
  landmark: {
    bg: 'bg-purple-600',
    border: 'border-purple-400',
    text: 'text-purple-400',
    glow: 'shadow-[0_0_15px_rgba(168,85,247,0.6)]',
    badgeBg: 'bg-purple-950/80 border-purple-500/30 text-purple-300'
  },
  banking: {
    bg: 'bg-teal-600',
    border: 'border-teal-400',
    text: 'text-teal-400',
    glow: 'shadow-[0_0_15px_rgba(20,184,166,0.6)]',
    badgeBg: 'bg-teal-950/80 border-teal-500/30 text-teal-300'
  }
};

function renderCategoryIcon(category: POICategory, className = "w-3.5 h-3.5 text-white") {
  switch (category) {
    case 'medical': return <HeartPulse className={className} />;
    case 'lodging': return <Hotel className={className} />;
    case 'dining': return <Utensils className={className} />;
    case 'shopping': return <ShoppingBag className={className} />;
    case 'transport': return <Fuel className={className} />;
    case 'landmark': return <Compass className={className} />;
    case 'banking': return <Building2 className={className} />;
    default: return <MapPin className={className} />;
  }
}

// Distance calculator helper
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function MapPlaceholder({ 
  children, 
  interactiveElements, 
  center = DEFAULT_MAP_CENTER,
  controlsClassName,
  onSelectPlace
}: MapPlaceholderProps) {
  const [mapMode, setMapMode] = useState<MapMode>('carto-dark');
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [activeApiKey, setActiveApiKey] = useState<string>(getCartoApiKey());

  // Points of Interest Layer States
  const [showPOILayer, setShowPOILayer] = useState(true);
  const [activeCategory, setActiveCategory] = useState<POICategory | 'all'>('all');
  const [poiSearchQuery, setPoiSearchQuery] = useState('');
  const [selectedPOI, setSelectedPOI] = useState<MapPOI | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(14);
  const [liveOSMPlaces, setLiveOSMPlaces] = useState<MapPOI[]>([]);
  const [isSearchingOSM, setIsSearchingOSM] = useState(false);
  const [isFilterBarCollapsed, setIsFilterBarCollapsed] = useState(false);

  // Dynamically re-check config or server-injected key on mount
  useEffect(() => {
    const key = getCartoApiKey();
    setActiveApiKey(key);

    if (!isCartoKeyConfigured()) {
      fetch('/api/config/map')
        .then(res => res.json())
        .then(data => {
          if (data?.cartoApiKey) {
            (window as any).__CARTO_BASEMAPS_API_KEY__ = data.cartoApiKey;
            setActiveApiKey(data.cartoApiKey);
          }
        })
        .catch(() => {});
    }
  }, []);

  // Live dynamic OSM search when user types a specific search query not in local list
  useEffect(() => {
    const trimmed = poiSearchQuery.trim();
    if (trimmed.length < 3) {
      setLiveOSMPlaces([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingOSM(true);
      try {
        const res = await fetch(`/api/places/osm-pois?q=${encodeURIComponent(trimmed)}`);
        const data = await res.json();
        if (data?.places && Array.isArray(data.places)) {
          const formatted: MapPOI[] = data.places.map((p: any) => ({
            id: p.id,
            name: p.name,
            category: p.category.includes('hospital') || p.category.includes('pharmacy') ? 'medical' :
                      p.category.includes('hotel') || p.category.includes('guest') ? 'lodging' :
                      p.category.includes('restaurant') || p.category.includes('cafe') ? 'dining' :
                      p.category.includes('shop') || p.category.includes('market') ? 'shopping' :
                      p.category.includes('fuel') || p.category.includes('parking') || p.category.includes('aeroway') ? 'transport' : 'landmark',
            categoryLabel: p.categoryLabel || 'Point of Interest',
            address: p.address,
            coordinates: p.coordinates as [number, number],
            source: 'OpenStreetMap Live',
            tags: [p.name.toLowerCase(), p.category.toLowerCase()]
          }));
          setLiveOSMPlaces(formatted);
        }
      } catch {
        // Fallback gracefully to local dataset
      } finally {
        setIsSearchingOSM(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [poiSearchQuery]);

  const hasConfiguredKey = isCartoKeyConfigured() || (activeApiKey && activeApiKey !== CARTO_BASEMAPS_API_KEY_PLACEHOLDER);

  // Combine curated verified Kathmandu POIs + any live OSM search additions
  const filteredPOIs = useMemo(() => {
    const pool: MapPOI[] = [...KATHMANDU_POIS, ...liveOSMPlaces];
    const seen = new Set<string>();
    const unique: MapPOI[] = [];
    for (const p of pool) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        unique.push(p);
      }
    }

    return unique.filter((poi: MapPOI) => {
      const matchesCategory = activeCategory === 'all' || poi.category === activeCategory;
      if (!matchesCategory) return false;

      if (!poiSearchQuery.trim()) return true;
      const q = poiSearchQuery.toLowerCase();
      return (
        poi.name.toLowerCase().includes(q) ||
        poi.address.toLowerCase().includes(q) ||
        poi.categoryLabel.toLowerCase().includes(q) ||
        poi.tags.some((t: string) => t.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, poiSearchQuery, liveOSMPlaces]);

  // HIGH-PRECISION CARTO & MAPLIBRE STYLES WITH TILE OVERSCALING
  // Critical fix: All raster sources define maxzoom: 19 so when zooming to level 20, 21, 22,
  // MapLibre GL automatically overzooms/overscales the native zoom 19 tiles instead of requesting 404/blank tiles!
  // In addition, carto-dark splits geometry and labels layer so labels are persistently visible and crisp.
  const styles = {
    // CARTO Dark Matter (Primary AR-RIDES Dark Theme with Persistent Labels)
    'carto-dark': {
      version: 8,
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      sources: {
        'carto-dark-base': {
          type: 'raster',
          tiles: getCartoRasterTiles('dark_nolabels', false),
          tileSize: 256,
          minzoom: 0,
          maxzoom: 19, // Informs MapLibre to overscale at zoom 20..22
          attribution: CARTO_ATTRIBUTION
        },
        'carto-dark-labels': {
          type: 'raster',
          tiles: getCartoRasterTiles('dark_only_labels', false),
          tileSize: 256,
          minzoom: 0,
          maxzoom: 19, // Informs MapLibre to overscale at zoom 20..22
          attribution: ''
        }
      },
      layers: [
        {
          id: 'carto-dark-base-layer',
          type: 'raster',
          source: 'carto-dark-base',
          minzoom: 0,
          maxzoom: 24
        },
        {
          id: 'carto-dark-labels-layer',
          type: 'raster',
          source: 'carto-dark-labels',
          minzoom: 0,
          maxzoom: 24
        }
      ]
    },

    // CARTO Voyager (High-contrast detailed street, road, and landmark basemap)
    'carto-voyager': {
      version: 8,
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      sources: {
        'carto-voyager-tiles': {
          type: 'raster',
          tiles: getCartoRasterTiles('voyager', false),
          tileSize: 256,
          minzoom: 0,
          maxzoom: 19,
          attribution: CARTO_ATTRIBUTION
        }
      },
      layers: [
        {
          id: 'carto-voyager-layer',
          type: 'raster',
          source: 'carto-voyager-tiles',
          minzoom: 0,
          maxzoom: 24
        }
      ]
    },

    // CARTO Positron (High-key daylight basemap with town, road and street labels)
    'carto-positron': {
      version: 8,
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      sources: {
        'carto-positron-tiles': {
          type: 'raster',
          tiles: getCartoRasterTiles('light_all', false),
          tileSize: 256,
          minzoom: 0,
          maxzoom: 19,
          attribution: CARTO_ATTRIBUTION
        }
      },
      layers: [
        {
          id: 'carto-positron-layer',
          type: 'raster',
          source: 'carto-positron-tiles',
          minzoom: 0,
          maxzoom: 24
        }
      ]
    },

    // Satellite Imagery (Esri World Imagery)
    'satellite': {
      version: 8,
      sources: {
        'esri-satellite': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
          ],
          tileSize: 256,
          minzoom: 0,
          maxzoom: 19,
          attribution: '&copy; Esri, Maxar, Earthstar Geographics'
        }
      },
      layers: [
        {
          id: 'esri-sat-layer',
          type: 'raster',
          source: 'esri-satellite',
          minzoom: 0,
          maxzoom: 24
        }
      ]
    },

    // OpenStreetMap Standard Detailed Community Street Grid
    'osm': {
      version: 8,
      sources: {
        'osm-standard': {
          type: 'raster',
          tiles: [
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
          ],
          tileSize: 256,
          minzoom: 0,
          maxzoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors'
        }
      },
      layers: [
        {
          id: 'osm-standard-layer',
          type: 'raster',
          source: 'osm-standard',
          minzoom: 0,
          maxzoom: 24
        }
      ]
    }
  };

  const handleSelectAsPickup = (poi: MapPOI) => {
    if (onSelectPlace) {
      onSelectPlace({
        id: poi.id,
        name: poi.name,
        address: poi.address,
        coordinates: poi.coordinates
      }, 'pickup');
    }
    setSelectedPOI(null);
  };

  const handleSelectAsDestination = (poi: MapPOI) => {
    if (onSelectPlace) {
      onSelectPlace({
        id: poi.id,
        name: poi.name,
        address: poi.address,
        coordinates: poi.coordinates
      }, 'dropoff');
    }
    setSelectedPOI(null);
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0A0B10]">
      {!mapError ? (
        <Map
          key={`map-${mapMode}-${hasConfiguredKey ? 'keyed' : 'placeholder'}`}
          mapLib={maplibregl as any}
          initialViewState={{
            longitude: center.lng,
            latitude: center.lat,
            zoom: 14,
            pitch: 52, // 3D perspective pitch
            bearing: 0
          }}
          minZoom={3} // Regional country view
          maxZoom={22} // Deep street and building level view with seamless overscaling
          mapStyle={styles[mapMode] as any}
          style={{ width: '100%', height: '100%' }}
          interactive={true}
          dragRotate={true}
          pitchWithRotate={true}
          touchPitch={true}
          attributionControl={false}
          onZoom={(e) => setCurrentZoom(e.viewState.zoom)}
          onError={(e) => {
            console.warn('MapLibre tile/GL error caught:', e);
            if (e?.error?.message?.includes('WebGL') || !window.WebGLRenderingContext) {
              setMapError(true);
            }
          }}
        >
          {/* Zoom controls, compass, and 3D pitch controls */}
          <NavigationControl 
            position="bottom-right" 
            showCompass={true} 
            showZoom={true} 
            visualizePitch={true} 
          />

          {/* Points of Interest (POIs) Markers on Map */}
          {showPOILayer && filteredPOIs.map((poi) => {
            const styling = CATEGORY_STYLES[poi.category] || CATEGORY_STYLES.landmark;
            const isSelected = selectedPOI?.id === poi.id;
            
            // Only show small badges when zoomed in sufficiently (z >= 12.5) to keep map clean
            if (currentZoom < 12.5) return null;

            return (
              <Marker
                key={poi.id}
                longitude={poi.coordinates[1]}
                latitude={poi.coordinates[0]}
                anchor="bottom"
                onClick={(e) => {
                  e.originalEvent.stopPropagation();
                  setSelectedPOI(poi);
                }}
              >
                <div className="group relative flex flex-col items-center cursor-pointer select-none">
                  {/* Floating Marker Icon Badge */}
                  <div className={`p-1.5 sm:p-2 rounded-2xl ${styling.bg} ${styling.glow} border-2 ${styling.border} transition-all duration-300 ${
                    isSelected ? 'scale-125 ring-4 ring-white/50 -translate-y-1' : 'group-hover:scale-115'
                  }`}>
                    {renderCategoryIcon(poi.category, "w-3 h-3 sm:w-3.5 sm:h-3.5 text-white")}
                  </div>

                  {/* Marker Pin Stem */}
                  <div className={`w-0.5 h-1.5 ${styling.bg} -mt-0.5`} />

                  {/* Clean text label attached under marker at high zoom levels (z >= 14.5) */}
                  {currentZoom >= 14.5 && (
                    <div className="mt-0.5 px-2 py-0.5 rounded-md bg-black/85 backdrop-blur-md border border-white/15 text-[10px] font-bold text-slate-200 whitespace-nowrap shadow-xl max-w-[150px] truncate pointer-events-none group-hover:scale-105 transition-transform">
                      {poi.name}
                    </div>
                  )}
                </div>
              </Marker>
            );
          })}

          {/* Interactive elements passed from active screens (pickup/dropoff markers, route polyline) */}
          {interactiveElements}
        </Map>
      ) : (
        /* Polished Dark Fallback for WebGL or Network-restricted environments */
        <div className="absolute inset-0 bg-[#07080D] flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden">
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.25) 0%, transparent 65%), linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 36px 36px, 36px 36px'
            }}
          />

          <div className="relative z-10 max-w-md bg-[#0F101A]/90 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 mx-auto">
              <MapPin className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">Kathmandu Valley Vector Map</h3>
              <p className="text-xs text-slate-400 mt-1">
                WebGL map canvas encountered a rendering restriction. Standard GPS location, waypoint pins, and booking services remain fully functional.
              </p>
            </div>

            <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-left text-xs text-slate-300 font-mono space-y-1">
              <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">Active Coordinates</p>
              <p>LAT {center.lat.toFixed(4)}° N · LNG {center.lng.toFixed(4)}° E</p>
              <p className="text-[11px] text-slate-400">Kathmandu Metropolitan City Hub</p>
            </div>

            <button
              type="button"
              onClick={() => setMapError(false)}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Real Map Tiles</span>
            </button>
          </div>

          <div className="absolute inset-0 pointer-events-none">
            {interactiveElements}
          </div>
        </div>
      )}

      {/* FLOATING POINTS OF INTEREST (POI) CATEGORY BAR & SEARCH (LEFT / TOP-LEFT) */}
      <div className="absolute top-20 sm:top-20 left-4 sm:left-6 z-[1900] max-w-[calc(100vw-32px)] sm:max-w-md pointer-events-auto">
        <div className="bg-[#0D0E14]/90 backdrop-blur-2xl border border-white/15 rounded-3xl p-2.5 sm:p-3 shadow-2xl space-y-2.5 transition-all">
          {/* Header Row: Title, Count, Collapse Toggle & Layer Toggle */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <MapPinned className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-white tracking-wide">Places of Interest</span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono text-indigo-300 font-bold">
                {filteredPOIs.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Show/Hide POI toggle */}
              <button
                type="button"
                onClick={() => setShowPOILayer(!showPOILayer)}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold uppercase transition-all cursor-pointer border ${
                  showPOILayer 
                    ? 'bg-indigo-600/90 border-indigo-400/50 text-white shadow-[0_0_12px_rgba(79,70,229,0.5)]' 
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
                title="Toggle POI markers on map"
              >
                {showPOILayer ? 'POIs Visible' : 'POIs Hidden'}
              </button>

              {/* Collapse/Expand Bar */}
              <button
                type="button"
                onClick={() => setIsFilterBarCollapsed(!isFilterBarCollapsed)}
                className="p-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title={isFilterBarCollapsed ? 'Expand place filters' : 'Collapse place filters'}
              >
                {isFilterBarCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!isFilterBarCollapsed && (
            <>
              {/* Live Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={poiSearchQuery}
                  onChange={(e) => setPoiSearchQuery(e.target.value)}
                  placeholder="Search hospitals, hotels, cafes, supermarkets..."
                  className="w-full pl-8 pr-8 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500/60 transition-colors"
                />
                {poiSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setPoiSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                {isSearchingOSM && (
                  <span className="absolute right-8 top-1/2 -translate-y-1/2 text-[10px] text-indigo-400 font-mono animate-pulse">
                    OSM Live...
                  </span>
                )}
              </div>

              {/* Category Filter Chips (Horizontal Scroll on Mobile) */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
                {POI_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-2.5 py-1.5 rounded-xl whitespace-nowrap transition-all cursor-pointer font-medium flex items-center gap-1.5 border shrink-0 ${
                        isActive
                          ? 'bg-indigo-600 border-indigo-400 text-white font-bold shadow-lg shadow-indigo-600/30'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {cat.id !== 'all' && renderCategoryIcon(cat.id, "w-3 h-3")}
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* CLICKED POI DETAILS MODAL / POPUP CARD */}
      {selectedPOI && (
        <div className="fixed sm:absolute bottom-6 sm:bottom-8 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-[2500] pointer-events-auto animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-[#0F101A]/95 backdrop-blur-2xl border border-white/20 rounded-3xl p-5 shadow-2xl text-left space-y-4">
            {/* Header: Category Badge + Close */}
            <div className="flex items-center justify-between">
              <div className={`px-2.5 py-1 rounded-full border text-[11px] font-bold flex items-center gap-1.5 ${
                CATEGORY_STYLES[selectedPOI.category]?.badgeBg || 'bg-white/10 text-white'
              }`}>
                {renderCategoryIcon(selectedPOI.category, "w-3 h-3")}
                <span>{selectedPOI.categoryLabel}</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPOI(null)}
                className="w-7 h-7 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Title & Description */}
            <div className="space-y-1">
              <h3 className="text-base font-black text-white tracking-tight leading-snug">
                {selectedPOI.name}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedPOI.description || selectedPOI.address}
              </p>
            </div>

            {/* Address & Distance pill */}
            <div className="p-3 rounded-2xl bg-black/60 border border-white/10 space-y-1 text-xs">
              <div className="flex items-start gap-2 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-tight">{selectedPOI.address}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[10px] font-mono text-slate-400">
                <span>EST DISTANCE</span>
                <span className="text-indigo-300 font-bold">
                  {calculateDistanceKm(center.lat, center.lng, selectedPOI.coordinates[0], selectedPOI.coordinates[1]).toFixed(1)} km from here
                </span>
              </div>
              <div className="text-[9px] font-mono text-slate-500">
                Source: {selectedPOI.source}
              </div>
            </div>

            {/* Action Buttons: Set Destination / Pickup */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleSelectAsPickup(selectedPOI)}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                <span>Set Pickup</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectAsDestination(selectedPOI)}
                className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-indigo-600/40"
              >
                <Car className="w-3.5 h-3.5" />
                <span>Ride Here</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOP-RIGHT CONTROLS: CARTO KEY STATUS & LAYER SWITCHER (WITH SPACED COORDINATES) */}
      <div className={`absolute ${controlsClassName || 'top-20 sm:top-20 right-4 sm:right-6'} z-[1900] flex items-center gap-3 sm:gap-3.5 pointer-events-auto`}>
        {/* CARTO Key Status Badge */}
        <button
          type="button"
          onClick={() => setShowKeyModal(true)}
          className={`flex items-center gap-2 px-3 py-2 rounded-2xl backdrop-blur-md border text-xs font-mono font-medium shadow-2xl transition-all cursor-pointer ${
            hasConfiguredKey 
              ? 'bg-emerald-950/70 border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/80' 
              : 'bg-amber-950/70 border-amber-500/30 text-amber-300 hover:bg-amber-900/80'
          }`}
          title="CARTO Basemaps API Key Status"
        >
          {hasConfiguredKey ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">CARTO Key: Active</span>
              <span className="sm:hidden">Key Active</span>
            </>
          ) : (
            <>
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">CARTO Key Config</span>
              <span className="sm:hidden">Setup Key</span>
            </>
          )}
        </button>

        {/* Layer Mode Menu Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLayerMenu(!showLayerMenu)}
            className="bg-black/80 backdrop-blur-md border border-white/20 p-2.5 rounded-2xl text-white shadow-2xl hover:bg-black/95 transition-all cursor-pointer group"
            title="Switch Map Layers (CARTO Dark, Voyager, Positron, Satellite, OSM)"
          >
            <Layers className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
          </button>

          {showLayerMenu && (
            <div className="absolute right-0 mt-2 bg-[#0D0E14]/95 backdrop-blur-xl border border-white/15 rounded-2xl overflow-hidden shadow-2xl flex flex-col w-56 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-3.5 py-2 border-b border-white/10 bg-white/5 flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  CARTO Basemaps
                </span>
                <span className="text-[9px] font-mono text-indigo-400">MapLibre GL</span>
              </div>

              {/* Mode 1: CARTO Dark Matter (High-Detail & Persistent Labels) */}
              <button
                type="button"
                onClick={() => { setMapMode('carto-dark'); setShowLayerMenu(false); }}
                className={`px-4 py-2.5 text-xs text-left transition-colors cursor-pointer flex flex-col ${
                  mapMode === 'carto-dark' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>CARTO Dark Matter</span>
                <span className="text-[10px] opacity-75 font-normal">Layered Street Labels (Night)</span>
              </button>

              {/* Mode 2: CARTO Voyager (High-Detail Navigation) */}
              <button
                type="button"
                onClick={() => { setMapMode('carto-voyager'); setShowLayerMenu(false); }}
                className={`px-4 py-2.5 text-xs text-left transition-colors border-t border-white/10 cursor-pointer flex flex-col ${
                  mapMode === 'carto-voyager' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>CARTO Voyager</span>
                <span className="text-[10px] opacity-75 font-normal">Urban Navigation & Roads</span>
              </button>

              {/* Mode 3: CARTO Positron */}
              <button
                type="button"
                onClick={() => { setMapMode('carto-positron'); setShowLayerMenu(false); }}
                className={`px-4 py-2.5 text-xs text-left transition-colors border-t border-white/10 cursor-pointer flex flex-col ${
                  mapMode === 'carto-positron' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>CARTO Positron</span>
                <span className="text-[10px] opacity-75 font-normal">High-Key Daylight</span>
              </button>

              {/* Mode 4: Satellite Imagery */}
              <button
                type="button"
                onClick={() => { setMapMode('satellite'); setShowLayerMenu(false); }}
                className={`px-4 py-2.5 text-xs text-left transition-colors border-t border-white/10 cursor-pointer flex flex-col ${
                  mapMode === 'satellite' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>Satellite Imagery</span>
                <span className="text-[10px] opacity-75 font-normal">Earth Aerial Photo</span>
              </button>

              {/* Mode 5: OpenStreetMap */}
              <button
                type="button"
                onClick={() => { setMapMode('osm'); setShowLayerMenu(false); }}
                className={`px-4 py-2.5 text-xs text-left transition-colors border-t border-white/10 cursor-pointer flex flex-col ${
                  mapMode === 'osm' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>OpenStreetMap</span>
                <span className="text-[10px] opacity-75 font-normal">Community Street Grid</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* CARTO Key Configuration & Security Instructions Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#0F101A] border border-white/15 rounded-3xl p-6 shadow-2xl text-left space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">CARTO Basemaps API Key</h3>
                  <p className="text-xs text-slate-400">Configuration & Domain Security</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold tracking-wider">Current Status</span>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-slate-200">
                    {hasConfiguredKey 
                      ? `${activeApiKey.slice(0, 8)}••••••••${activeApiKey.slice(-4)}` 
                      : 'Placeholder (YOUR_CARTO_BASEMAPS_API_KEY)'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    hasConfiguredKey ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {hasConfiguredKey ? 'Active Key' : 'Needs Real Key'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-white">Step-by-Step Instructions:</span>
                <ol className="list-decimal list-inside space-y-1.5 pl-1 text-slate-400">
                  <li>Log in to your <strong className="text-white">CARTO Workspace</strong> (carto.com).</li>
                  <li>Navigate to <strong className="text-white">Settings &rarr; API Keys</strong>.</li>
                  <li>Create or copy a key with <strong className="text-white">Basemaps</strong> service access.</li>
                  <li>Add it to your environment file <code className="px-1.5 py-0.5 rounded bg-black/60 text-indigo-300 font-mono">.env</code>:
                    <pre className="mt-1.5 p-2 rounded-xl bg-black/60 border border-white/10 text-[11px] font-mono text-indigo-200">
                      CARTO_BASEMAPS_API_KEY="your_actual_key_here"
                    </pre>
                  </li>
                </ol>
              </div>

              <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 text-indigo-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-indigo-300">
                  <AlertTriangle className="w-4 h-4 text-indigo-400" />
                  <span>Domain Restriction & Security</span>
                </div>
                <p className="text-[11px] leading-relaxed text-indigo-200/90">
                  Because browser map tiles request CARTO basemaps directly, this key is client-facing (not a secret backend token).
                  Secure it in your CARTO Dashboard under <strong>Allowed Domains</strong> by restricting it to your domain (e.g. <code>*.run.app</code> or your production domain).
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory CARTO & OpenStreetMap Legal Attribution Badge */}
      <div className="absolute bottom-2 left-3 z-[1500] px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-[10px] text-slate-400 select-none pointer-events-auto">
        <span dangerouslySetInnerHTML={{ __html: CARTO_ATTRIBUTION }} />
      </div>

      {/* Overlay Layer for custom elements / booking screens */}
      <div className="absolute inset-0 pointer-events-none z-[1000]">
        {children}
      </div>
    </div>
  );
}
