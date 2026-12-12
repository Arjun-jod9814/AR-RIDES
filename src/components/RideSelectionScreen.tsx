import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  CreditCard, 
  Banknote, 
  MapPin, 
  Navigation2, 
  Bike, 
  CarFront, 
  Package, 
  Flag, 
  ChevronDown, 
  ChevronUp,
  Map as MapIcon,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { Location, RideOption } from '../types';
import { RIDE_OPTIONS } from '../data';
import { MapPlaceholder } from './MapPlaceholder';
import { MiniVehicle3D } from './MiniVehicle3D';
import { Marker, Source, Layer } from 'react-map-gl/maplibre';

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

interface RideSelectionScreenProps {
  pickup: Location;
  dropoff: Location;
  stops?: Location[];
  onBack: () => void;
  onBook: (option: RideOption) => void;
}

export function RideSelectionScreen({ pickup, dropoff, stops = [], onBack, onBook }: RideSelectionScreenProps) {
  const [routeGeoJSON, setRouteGeoJSON] = useState<any>(null);
  const [routeDistanceKm, setRouteDistanceKm] = useState<number | null>(null);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const rideOptionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pickup.coordinates && dropoff.coordinates) {
      const fetchRoute = async () => {
        try {
          const coordinates = [
            `${pickup.coordinates[1]},${pickup.coordinates[0]}`,
            ...stops.map(s => `${s.coordinates[1]},${s.coordinates[0]}`),
            `${dropoff.coordinates[1]},${dropoff.coordinates[0]}`
          ].join(';');
          
          const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`);
          const data = await res.json();
          if (data.routes && data.routes.length > 0) {
            setRouteGeoJSON(data.routes[0].geometry);
            setRouteDistanceKm(data.routes[0].distance / 1000);
          }
        } catch (e) {
          console.error('Failed to fetch route', e);
        }
      };
      fetchRoute();
    }
  }, [pickup.coordinates, dropoff.coordinates, stops]);

  const distanceKm = useMemo(() => {
    if (routeDistanceKm !== null) return routeDistanceKm;
    if (pickup.coordinates && dropoff.coordinates) {
      return calculateDistance(pickup.coordinates[0], pickup.coordinates[1], dropoff.coordinates[0], dropoff.coordinates[1]);
    }
    return 3.5;
  }, [pickup.coordinates, dropoff.coordinates, routeDistanceKm]);

  const dynamicRideOptions = useMemo(() => {
    return RIDE_OPTIONS.map(opt => {
      let baseFare = opt.name.includes('Moto') ? 40 : opt.name.includes('Sedan') ? 100 : opt.name.includes('SUV') ? 180 : 60;
      let ratePerKm = opt.name.includes('Moto') ? 22 : opt.name.includes('Sedan') ? 50 : opt.name.includes('SUV') ? 75 : 30;
      
      let calculatedPrice = Math.ceil(baseFare + distanceKm * ratePerKm);
      let calculatedEta = Math.ceil(distanceKm * 2.8) + opt.eta;

      return {
        ...opt,
        price: calculatedPrice > 0 ? calculatedPrice : opt.price,
        eta: calculatedEta > 0 ? calculatedEta : opt.eta
      };
    });
  }, [distanceKm]);

  const [selectedRideId, setSelectedRideId] = useState<string>(RIDE_OPTIONS[0].id);
  const selectedRide = dynamicRideOptions.find(r => r.id === selectedRideId) || dynamicRideOptions[0];

  // Map option to 3D vehicle model type and accent color
  const selected3DType: 'hypercar' | 'sedan' | 'moto' | 'suv' = 
    selectedRide.id === 'hypercar' ? 'hypercar' : selectedRide.id === 'moto' ? 'moto' : selectedRide.id === 'comfort' ? 'suv' : 'sedan';
  const selected3DColor = 
    selectedRide.id === 'hypercar' ? 0x0b0c10 : selectedRide.id === 'moto' ? 0xf59e0b : selectedRide.id === 'comfort' ? 0x38bdf8 : 0x6366f1;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0A0A0A]">
      {/* Full-Screen Interactive Map Canvas */}
      <div className="absolute inset-0">
        <MapPlaceholder 
          center={pickup.coordinates ? { lat: pickup.coordinates[0], lng: pickup.coordinates[1] } : undefined}
          interactiveElements={
            <>
              {pickup.coordinates && (
                <Marker longitude={pickup.coordinates[1]} latitude={pickup.coordinates[0]}>
                  <div className="w-5 h-5 rounded-full bg-blue-500 shadow-[0_0_15px_#3b82f6] border-2 border-white -ml-2.5 -mt-2.5 flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </Marker>
              )}
              {stops && stops.map((stop, index) => (
                <Marker key={stop.id} longitude={stop.coordinates[1]} latitude={stop.coordinates[0]}>
                  <div className="w-5 h-5 rounded-full bg-purple-500 shadow-[0_0_15px_#a855f7] border-2 border-white -ml-2.5 -mt-2.5 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white leading-none">{index + 1}</span>
                  </div>
                </Marker>
              ))}
              {dropoff.coordinates && (
                <Marker longitude={dropoff.coordinates[1]} latitude={dropoff.coordinates[0]}>
                  <div className="bg-orange-500 text-white p-1 rounded-md shadow-lg border-2 border-white -ml-3 -mt-6">
                    <Flag className="w-4 h-4" />
                  </div>
                </Marker>
              )}
              {pickup.coordinates && dropoff.coordinates && (
                <Source type="geojson" data={{
                  type: 'Feature',
                  properties: {},
                  geometry: routeGeoJSON || {
                    type: 'LineString',
                    coordinates: [
                      [pickup.coordinates[1], pickup.coordinates[0]],
                      ...stops.map(s => [s.coordinates[1], s.coordinates[0]]),
                      [dropoff.coordinates[1], dropoff.coordinates[0]]
                    ]
                  }
                }}>
                  <Layer
                    id="route-line-bg"
                    type="line"
                    paint={{
                      'line-color': '#3730A3',
                      'line-width': 8,
                      'line-opacity': 0.6
                    }}
                  />
                  <Layer
                    id="route-line"
                    type="line"
                    paint={{
                      'line-color': '#6366F1',
                      'line-width': 4
                    }}
                  />
                </Source>
              )}
            </>
          }
        >
          {pickup.coordinates && dropoff.coordinates && (
            <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-white font-bold shadow-2xl flex items-center pointer-events-auto z-[1500]">
              <Navigation2 className="w-4 h-4 mr-2 text-indigo-400" />
              {distanceKm.toFixed(1)} km route distance
            </div>
          )}
        </MapPlaceholder>
        
        {/* Back Button */}
        <button 
          type="button"
          onClick={onBack}
          className="absolute top-6 left-6 bg-black/70 backdrop-blur-2xl p-3 rounded-full shadow-2xl border border-white/10 text-slate-300 hover:text-white transition-colors z-[2500] cursor-pointer"
          title="Back to search"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Floating Ride Confirmation Panel */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ 
          y: isPanelCollapsed ? 'calc(100% - 94px)' : 0,
          opacity: 1 
        }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="absolute bottom-0 left-0 right-0 lg:bottom-8 lg:left-8 lg:right-auto lg:w-[440px] bg-[#121216]/95 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-t-[36px] lg:rounded-[36px] z-[2000] flex flex-col max-h-[82vh] lg:max-h-[calc(100vh-64px)] overflow-hidden"
      >
        {/* Addresses & Slide Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex flex-col space-y-3 shrink-0 bg-[#121216]">
          {/* Slide Control Bar */}
          <div 
            onClick={() => setIsPanelCollapsed(!isPanelCollapsed)}
            className="w-full flex flex-col items-center pb-1 cursor-pointer group select-none"
          >
            <div className="w-12 h-1.5 bg-white/20 group-hover:bg-indigo-400 rounded-full transition-colors mb-2.5" />
            
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  <MapIcon className="w-3 h-3 text-indigo-400 shrink-0" />
                  <span className="truncate">{isPanelCollapsed ? 'Map View' : 'Ride & 3D Model'}</span>
                </span>
                <span className="text-[11px] text-slate-400 hidden xs:inline truncate">
                  {isPanelCollapsed ? 'Inspect route on map' : 'Select class & confirm'}
                </span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPanelCollapsed(!isPanelCollapsed);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer shrink-0 ${
                  isPanelCollapsed
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white ring-2 ring-indigo-400/50'
                    : 'bg-white/10 text-slate-200 hover:text-white border border-white/10'
                }`}
              >
                {isPanelCollapsed ? (
                  <>
                    <ChevronUp className="w-4 h-4 text-white" />
                    <span>Slide Up</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 text-indigo-300" />
                    <span>To Map</span>
                  </>
                )}
              </button>
            </div>

            {/* Collapsed Dock Summary Row */}
            {isPanelCollapsed && (
              <div className="w-full flex items-center justify-between pt-2.5 mt-2 border-t border-white/10 text-xs">
                <div className="flex items-center gap-2 text-slate-200 min-w-0">
                  <span className="font-extrabold text-indigo-300 truncate">{selectedRide.name.toUpperCase()}</span>
                  <span className="font-black text-white whitespace-nowrap">NPR {selectedRide.price}</span>
                  <span className="text-slate-400 text-[10px] hidden sm:inline">(~{selectedRide.eta}m)</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBook(selectedRide);
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-xs transition-all shadow-md cursor-pointer whitespace-nowrap"
                >
                  CONFIRM NOW
                </button>
              </div>
            )}
          </div>

          {/* Address Details */}
          {!isPanelCollapsed && (
            <>
              <div className="space-y-2 relative">
                <div className="flex items-center gap-3 bg-white/5 p-2.5 rounded-2xl border border-white/5">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Pickup</p>
                    <p className="font-semibold text-xs text-slate-200 truncate">{pickup.name}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 bg-white/5 p-2.5 rounded-2xl border border-white/5">
                  <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Destination</p>
                    <p className="font-semibold text-xs text-slate-200 truncate">{dropoff.name}</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-0.5">
                <div className="flex items-center text-slate-300">
                  <Navigation2 className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
                  <span className="text-xs font-semibold">{distanceKm.toFixed(1)} km driving distance</span>
                </div>
                <div className="text-xs font-semibold text-slate-300 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/5">
                  ~{Math.ceil(distanceKm * 3)} min
                </div>
              </div>
            </>
          )}
        </div>

        {/* Live Interactive 3D Model Preview Card for Current Selection */}
        {!isPanelCollapsed && (
          <div className="mx-4 mt-3 p-2.5 bg-[#090A0E] border border-indigo-500/30 rounded-2xl shadow-xl flex items-center justify-between shrink-0">
            <div className="w-1/2 h-24 relative overflow-hidden rounded-xl bg-black/40 border border-white/5">
              <MiniVehicle3D
                vehicleType={selected3DType}
                colorHex={selected3DColor}
                height="100%"
                autoRotate={true}
                showRings={false}
              />
              <span className="absolute bottom-1 right-1.5 text-[8px] font-mono text-slate-500 bg-black/70 px-1 rounded">
                3D Preview
              </span>
            </div>
            <div className="w-1/2 pl-3 text-left">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[9px] font-mono font-bold mb-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>Selected Tier</span>
              </div>
              <h4 className="text-sm font-black text-white">{selectedRide.name}</h4>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{selectedRide.description}</p>
              <p className="text-[11px] font-mono text-emerald-400 font-bold mt-1">NPR {selectedRide.price} · {selectedRide.capacity} PAX</p>
            </div>
          </div>
        )}

        {/* Ride Options List */}
        <div 
          ref={rideOptionsRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-4 space-y-2.5 scrollbar-thin"
        >
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1">Choose Ride Tier</p>
          
          {dynamicRideOptions.map((option) => (
            <div 
              key={option.id}
              onClick={() => setSelectedRideId(option.id)}
              className={`flex flex-row items-center p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer transform hover:-translate-y-1 ${
                selectedRide.id === option.id 
                  ? 'bg-gradient-to-r from-indigo-950/70 to-[#121324] border-indigo-500 shadow-[0_12px_30px_rgba(79,70,229,0.35)] -translate-y-0.5 ring-1 ring-indigo-400/40' 
                  : 'bg-[#12131C]/60 backdrop-blur-md border-white/10 hover:bg-[#1A1C2C]/80 hover:border-indigo-500/30'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                selectedRide.id === option.id
                  ? 'bg-indigo-500/20 border-indigo-500/60 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.4)]'
                  : 'bg-white/5 border-white/10 text-slate-400'
              }`}>
                {option.icon === 'Bike' ? <Bike className="w-6 h-6" /> : <CarFront className="w-6 h-6" />}
              </div>
              
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h3 className={`font-black text-xs tracking-wider ${selectedRide.id === option.id ? 'text-indigo-300' : 'text-slate-200'}`}>
                    {option.name.toUpperCase()}
                  </h3>
                  <div className="bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold text-indigo-300">
                    {option.capacity} PAX
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{option.description} · {option.eta} min</p>
              </div>

              <div className="text-right ml-2 flex flex-col items-end shrink-0">
                <span className="font-black text-sm text-white font-mono">NPR {option.price}</span>
                {selectedRide.id === option.id && <span className="text-[9px] text-emerald-400 font-extrabold mt-0.5 font-mono">3D ACTIVE</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/10 bg-[#121216] shrink-0">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="text-slate-400 font-medium">Payment Method</span>
            <span className="font-semibold flex items-center text-slate-200">
              <Banknote className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> Cash · NPR {selectedRide.price}
            </span>
          </div>
          
          <button 
            type="button"
            onClick={() => onBook(selectedRide)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-base py-4 rounded-2xl tracking-wide shadow-[0_0_25px_rgba(79,70,229,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>CONFIRM {selectedRide.name.toUpperCase()}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
