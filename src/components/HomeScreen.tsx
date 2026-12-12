import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  MapPin, 
  Clock, 
  Navigation, 
  History, 
  Sparkles, 
  Home as HomeIcon, 
  Briefcase, 
  Bookmark, 
  Compass, 
  AlertCircle, 
  ArrowLeft,
  X,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  User as UserIcon,
  LogOut,
  CarFront,
  Bike,
  Shield,
  RotateCcw
} from 'lucide-react';
import { Location, AIPlaceResult } from '../types';
import { POPULAR_LOCATIONS } from '../data';
import { MapPlaceholder } from './MapPlaceholder';
import { AIPlaceCard } from './AIPlaceCard';
import { MiniVehicle3D } from './MiniVehicle3D';
import { auth, signInWithGoogle, logOutUser } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

interface HomeScreenProps {
  onRouteSelected: (pickup: Location, dropoff: Location, stops?: Location[]) => void;
  onOpenHistory: () => void;
  onBackToLanding?: () => void;
}

const AI_SUGGESTIONS = [
  'Cozy cafes with fast Wi-Fi in Thamel',
  'Historical heritage sites in Patan',
  'Top-rated Nepali Thakali restaurants',
  'Scenic rooftop spots with mountain views',
  'Quiet coworking cafes in Lalitpur'
];

export function HomeScreen({ onRouteSelected, onOpenHistory, onBackToLanding }: HomeScreenProps) {
  const [mode, setMode] = useState<'initial' | 'searching' | 'map_pin'>('initial');
  const [searchTab, setSearchTab] = useState<'standard' | 'ai_places'>('standard');
  const [activeField, setActiveField] = useState<'pickup' | 'dropoff' | 'stop'>('dropoff');
  const [pickupSearch, setPickupSearch] = useState('');
  const [dropoffSearch, setDropoffSearch] = useState('');
  const [stopSearch, setStopSearch] = useState('');
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [stops, setStops] = useState<Location[]>([]);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [isSheetCollapsed, setIsSheetCollapsed] = useState(false);
  const [isSearchPanelCollapsed, setIsSearchPanelCollapsed] = useState(false);
  const contentBodyRef = useRef<HTMLDivElement>(null);

  // 3D Fleet preview state
  const [show3DFleetModal, setShow3DFleetModal] = useState(false);
  const [selected3DFleetTier, setSelected3DFleetTier] = useState<'hypercar' | 'sedan' | 'moto' | 'suv'>('hypercar');
  const [selectedColorHex, setSelectedColorHex] = useState(0x0b0c10);

  // User Auth State from Firebase
  const [user, setUser] = useState<FirebaseUser | null>(null);
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // AI Place Search state
  const [aiQuery, setAiQuery] = useState('');
  const [aiPlaces, setAiPlaces] = useState<AIPlaceResult[]>([]);
  const [aiSummary, setAiSummary] = useState('');
  const [isAiSearching, setIsAiSearching] = useState(false);

  // Saved locations
  const [savedPlaces] = useState({
    home: { id: 'home', name: 'Home', address: 'Patan, Lalitpur', coordinates: [27.6728, 85.3253] as [number, number] },
    work: { id: 'work', name: 'Work', address: 'Durbar Marg, Kathmandu', coordinates: [27.7120, 85.3175] as [number, number] },
    saved: { id: 'saved', name: 'Saved Spot', address: 'Thamel, Kathmandu', coordinates: [27.7153, 85.3123] as [number, number] }
  });

  const [currentLocation, setCurrentLocation] = useState<Location>({
    id: 'current',
    name: 'Current Location',
    address: 'Locating...',
    coordinates: [27.7172, 85.3240] // Kathmandu Valley
  });

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=16&addressdetails=1`);
          const data = await res.json();
          const addressParts = [];
          if (data.address) {
            if (data.address.road) addressParts.push(data.address.road);
            if (data.address.suburb || data.address.neighbourhood) addressParts.push(data.address.suburb || data.address.neighbourhood);
            if (data.address.city || data.address.town) addressParts.push(data.address.city || data.address.town);
          }
          const shortAddress = addressParts.length > 0 ? addressParts.join(', ') : 'Current Location';
          setCurrentLocation({
            id: 'current',
            name: 'My Location',
            address: shortAddress,
            coordinates: [lat, lon]
          });
          setPickupSearch(shortAddress);
        } catch {
          setCurrentLocation({
            id: 'current',
            name: 'My Location',
            address: 'Kathmandu, Nepal',
            coordinates: [lat, lon]
          });
          setPickupSearch('Kathmandu, Nepal');
        }
      }, () => {
        setCurrentLocation(prev => ({ ...prev, address: 'Kathmandu, Nepal' }));
        setPickupSearch('Kathmandu, Nepal');
      });
    }
  }, []);

  // Standard address geocode search
  const handleCustomSearch = async (type: 'pickup' | 'dropoff' | 'stop') => {
    const query = type === 'pickup' ? pickupSearch : type === 'dropoff' ? dropoffSearch : stopSearch;
    if (!query || !query.trim()) return;

    setIsGeocoding(true);
    setFeedbackNotice(null);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
      const data = await res.json();

      if (data && data.length > 0) {
        const location: Location = {
          id: `custom_${Date.now()}`,
          name: query,
          address: data[0].display_name.split(',').slice(0, 3).join(','),
          coordinates: [parseFloat(data[0].lat), parseFloat(data[0].lon)]
        };

        if (type === 'pickup') {
          setCurrentLocation(location);
          setPickupSearch(location.name);
          setActiveField('dropoff');
        } else if (type === 'stop') {
          setStops([...stops, location]);
          setStopSearch('');
          setActiveField('dropoff');
        } else {
          onRouteSelected(currentLocation, location, stops);
        }
      } else {
        setFeedbackNotice(`Location "${query}" not found. Try selecting directly on the map.`);
      }
    } catch {
      setFeedbackNotice('Network error while searching location. Please try again.');
    } finally {
      setIsGeocoding(false);
    }
  };

  // Perform AI-grounded place search
  const handleAiPlaceSearch = async (queryToSearch: string) => {
    const q = queryToSearch.trim();
    if (!q) return;
    setIsAiSearching(true);
    setFeedbackNotice(null);
    try {
      const response = await fetch('/api/places/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          userLocation: {
            lat: currentLocation.coordinates[0],
            lng: currentLocation.coordinates[1]
          }
        })
      });
      if (!response.ok) {
        throw new Error('Failed to fetch AI place search results');
      }
      const data = await response.json();
      setAiSummary(data.summary || '');
      setAiPlaces(data.places || []);
    } catch (err: any) {
      console.error('AI place search error:', err);
      setFeedbackNotice('Could not reach AI Place Search service. Showing curated places.');
    } finally {
      setIsAiSearching(false);
    }
  };

  const handleLaunchAiMode = (initialPrompt?: string) => {
    setIsSheetCollapsed(false);
    setMode('searching');
    setSearchTab('ai_places');
    if (initialPrompt) {
      setAiQuery(initialPrompt);
      handleAiPlaceSearch(initialPrompt);
    } else if (aiPlaces.length === 0) {
      handleAiPlaceSearch('Top recommended cafes and heritage places in Kathmandu');
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-transparent overflow-hidden">
      {/* Map Surface */}
      <MapPlaceholder 
        center={currentLocation.coordinates ? { lat: currentLocation.coordinates[0], lng: currentLocation.coordinates[1] } : undefined}
        onSelectPlace={(location, type) => {
          if (type === 'pickup') {
            setCurrentLocation(location);
            setPickupSearch(location.name);
          } else {
            onRouteSelected(currentLocation, location, stops);
          }
        }}
      >
        {/* Map Center Pins based on mode */}
        {mode === 'initial' && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-[1000]">
            <div className="bg-black/70 backdrop-blur-md border border-white/10 text-slate-200 px-3 py-1 rounded-full text-xs font-bold mb-2 shadow-xl">
              MAP VIEW
            </div>
            <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center">
              <div className="w-4 h-4 bg-indigo-500 rounded-full shadow-[0_0_15px_#4F46E5]" />
            </div>
          </div>
        )}
        {mode === 'map_pin' && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-[1000]">
            <div className="bg-black/90 backdrop-blur-md border border-white/20 text-white px-4 py-1.5 rounded-full text-xs font-bold mb-1 shadow-xl">
              Set Destination
            </div>
            <div className="w-1 bg-white h-4 shadow-xl"></div>
            <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_15px_#FFFFFF]" />
          </div>
        )}
      </MapPlaceholder>

      {/* Top Bar (Initial Mode) */}
      <AnimatePresence>
        {mode === 'initial' && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 p-4 sm:p-6 z-[2000] pointer-events-none flex justify-between items-start"
          >
            <div className="flex items-center space-x-2 sm:space-x-3 pointer-events-auto">
              {onBackToLanding && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="bg-black/80 backdrop-blur-xl rounded-full shadow-2xl border border-white/10 p-2.5 sm:p-3 hover:bg-white/10 transition-colors text-slate-300 hover:text-white cursor-pointer"
                  title="Return to 3D Landing Portal"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div className="bg-black/80 backdrop-blur-xl rounded-full shadow-2xl border border-white/10 px-3.5 sm:px-4 py-2 sm:py-2.5 flex items-center space-x-2.5 sm:space-x-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-white text-xs sm:text-sm shadow-[0_0_15px_rgba(79,70,229,0.5)]">
                  AR
                </div>
                <span className="font-black text-base sm:text-lg tracking-tighter italic text-slate-100">AR-RIDES</span>
              </div>

              {/* 3D Fleet Modal Trigger */}
              <button
                type="button"
                onClick={() => setShow3DFleetModal(true)}
                className="bg-indigo-600/90 hover:bg-indigo-500 backdrop-blur-xl rounded-full shadow-[0_0_20px_rgba(79,70,229,0.4)] border border-indigo-400/50 px-3.5 sm:px-4 py-2 sm:py-2.5 text-white cursor-pointer flex items-center gap-2 group transition-all"
                title="Inspect 3D Fleet Models"
              >
                <CarFront className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                <span className="text-xs font-black tracking-wide">3D Fleet</span>
              </button>

              <button
                type="button"
                onClick={onOpenHistory}
                className="bg-black/80 backdrop-blur-xl rounded-full shadow-2xl border border-white/10 px-3 sm:px-4 py-2 sm:py-2.5 hover:bg-white/10 transition-colors text-slate-300 hover:text-white cursor-pointer flex items-center gap-2 group"
                title="View Trip History"
              >
                <History className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-slate-200">Trips</span>
              </button>
            </div>

            {/* Top Right User Profile / Auth Button */}
            <div className="pointer-events-auto">
              {user ? (
                <div className="bg-black/80 backdrop-blur-xl rounded-full border border-white/10 p-1.5 flex items-center gap-2 shadow-2xl">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'Rider'} className="w-8 h-8 rounded-full border border-indigo-500/40 object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-300">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => logOutUser()}
                    className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors pr-2 cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="bg-black/80 backdrop-blur-xl border border-white/10 hover:border-indigo-500/40 px-3 py-2 rounded-full text-xs font-bold text-slate-200 hover:text-white transition-all shadow-2xl flex items-center gap-1.5 cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-indigo-400" />
                  <span>Sign In</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Non-blocking feedback notice banner */}
      {feedbackNotice && (
        <div className="absolute top-20 left-4 right-4 lg:left-8 lg:w-[420px] z-[3000] bg-rose-950/90 border border-rose-500/40 backdrop-blur-xl text-rose-200 p-3 rounded-2xl flex items-start gap-2 shadow-2xl">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <p className="text-xs flex-1 leading-relaxed">{feedbackNotice}</p>
          <button
            type="button"
            onClick={() => setFeedbackNotice(null)}
            className="text-rose-400 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bottom Sheet / Side Panel (Initial Mode) */}
      <AnimatePresence>
        {mode === 'initial' && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 lg:bottom-8 lg:left-8 lg:right-auto lg:w-[420px] bg-[#121216]/95 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-t-[36px] lg:rounded-[36px] z-[2000] flex flex-col pointer-events-auto max-h-[85vh] lg:max-h-[88vh] overflow-hidden"
            initial={{ y: '100%' }}
            animate={{ y: isSheetCollapsed ? 'calc(100% - 66px)' : 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
          >
            {/* Grab handle and Slide Up / Down bar */}
            <div
              onClick={() => setIsSheetCollapsed(prev => !prev)}
              className="w-full flex items-center justify-between px-5 pt-3.5 pb-2.5 shrink-0 cursor-pointer border-b border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-colors group select-none"
            >
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full transition-colors ${isSheetCollapsed ? 'bg-orange-500' : 'bg-indigo-500 shadow-[0_0_8px_#6366F1]'}`} />
                <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">
                  {isSheetCollapsed ? 'Where to? (Click to Slide Up)' : 'Nepal Rides · 3D Active'}
                </span>
              </div>
              <div className="flex flex-col items-center py-1 px-2 cursor-pointer" title={isSheetCollapsed ? 'Slide Up' : 'Slide Down'}>
                <div className="w-12 h-1.5 bg-white/20 group-hover:bg-white/40 rounded-full transition-colors" />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSheetCollapsed(prev => !prev);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 hover:text-white border border-indigo-500/40 hover:border-indigo-400 transition-all shadow-md cursor-pointer"
              >
                {isSheetCollapsed ? (
                  <>
                    <ChevronUp className="w-4 h-4 text-indigo-400" />
                    <span>Slide Up</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 text-indigo-400" />
                    <span>Slide Down</span>
                  </>
                )}
              </button>
            </div>

            {/* Scrollable container for initial options */}
            <div className="flex-1 min-h-0 px-6 pb-6 pt-2 overflow-y-auto overscroll-contain touch-pan-y space-y-4 scrollbar-thin">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-slate-100 tracking-tight">Where to?</h2>
                <span className="text-[11px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
                  Kathmandu
                </span>
              </div>

              {/* Primary destination input trigger */}
              <button
                type="button"
                onClick={() => {
                  setIsSheetCollapsed(false);
                  setMode('searching');
                  setSearchTab('standard');
                  setActiveField('dropoff');
                }}
                className="w-full bg-white/5 hover:bg-white/10 p-4 rounded-2xl border border-white/10 flex items-center space-x-3 transition-colors text-left group cursor-pointer shadow-inner"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-orange-500 group-hover:scale-125 transition-transform shrink-0"></div>
                <span className="text-slate-400 group-hover:text-slate-200 font-medium text-sm flex-1">Enter destination or address...</span>
                <Search className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
              </button>



              {/* AI Place Search Banner Trigger */}
              <div
                onClick={() => handleLaunchAiMode()}
                className="bg-gradient-to-r from-indigo-950/60 via-purple-950/50 to-slate-900/60 border border-indigo-500/30 hover:border-indigo-400/60 p-4 rounded-2xl transition-all cursor-pointer shadow-lg group relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3 relative z-10">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0 text-indigo-300 group-hover:rotate-6 transition-transform">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-sm text-white">AI Place & Review Search</h4>
                      <span className="text-[9px] font-extrabold uppercase tracking-wider bg-indigo-500/30 text-indigo-200 px-1.5 py-0.5 rounded">NEW</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-snug">
                      Ask in natural language: find trending cafes, heritage sights, and live Google reviews.
                    </p>
                  </div>
                  <Compass className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition-transform shrink-0 mt-1" />
                </div>
              </div>

              {/* Home, Work, and Saved Places */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1">
                  Saved Places
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onRouteSelected(currentLocation, savedPlaces.home)}
                    className="bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/5 flex flex-col items-center cursor-pointer transition-all text-center group"
                    title={`Ride to ${savedPlaces.home.name}`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-1.5 text-indigo-400 group-hover:scale-110 transition-transform">
                      <HomeIcon className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-200">{savedPlaces.home.name}</div>
                    <div className="text-[10px] text-slate-400 truncate w-full mt-0.5">{savedPlaces.home.address}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRouteSelected(currentLocation, savedPlaces.work)}
                    className="bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/5 flex flex-col items-center cursor-pointer transition-all text-center group"
                    title={`Ride to ${savedPlaces.work.name}`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-1.5 text-blue-400 group-hover:scale-110 transition-transform">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-200">{savedPlaces.work.name}</div>
                    <div className="text-[10px] text-slate-400 truncate w-full mt-0.5">{savedPlaces.work.address}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRouteSelected(currentLocation, savedPlaces.saved)}
                    className="bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/5 flex flex-col items-center cursor-pointer transition-all text-center group"
                    title={`Ride to ${savedPlaces.saved.name}`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-1.5 text-emerald-400 group-hover:scale-110 transition-transform">
                      <Bookmark className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-200">{savedPlaces.saved.name}</div>
                    <div className="text-[10px] text-slate-400 truncate w-full mt-0.5">{savedPlaces.saved.address}</div>
                  </button>
                </div>
              </div>

              {/* Popular destinations list */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1">
                  Popular in Kathmandu Valley
                </div>
                <div className="space-y-1.5">
                  {POPULAR_LOCATIONS.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => onRouteSelected(currentLocation, loc)}
                      className="w-full flex items-center space-x-3.5 p-3 hover:bg-white/5 rounded-2xl transition-colors border border-transparent hover:border-white/5 text-left cursor-pointer group"
                    >
                      <div className="w-9 h-9 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center shrink-0 group-hover:border-indigo-500/40">
                        <Clock className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <p className="font-semibold text-sm text-slate-200 group-hover:text-white truncate">{loc.name}</p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{loc.address}</p>
                      </div>
                      <Navigation className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Search Interface (Standard & AI Place Search) */}
      <AnimatePresence>
        {(mode === 'searching' || mode === 'map_pin') && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: isSearchPanelCollapsed ? 'calc(100% - 88px)' : 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="absolute inset-x-4 top-4 bottom-4 lg:inset-auto lg:top-8 lg:left-8 lg:w-[460px] lg:bottom-8 z-[2000] flex flex-col pointer-events-none"
          >
            <div className="w-full h-full bg-[#121216]/95 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl flex flex-col pointer-events-auto overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b border-white/10 flex flex-col space-y-3 shrink-0 bg-white/[0.02]">
                <div
                  onClick={() => setIsSearchPanelCollapsed(prev => !prev)}
                  className="w-full flex items-center justify-between cursor-pointer py-0.5 px-1 group select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full transition-colors ${isSearchPanelCollapsed ? 'bg-orange-500' : 'bg-indigo-500 shadow-[0_0_8px_#6366F1]'}`} />
                    <span className="text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors">
                      {isSearchPanelCollapsed ? 'Planner (Click to Slide Up)' : 'Route & Places'}
                    </span>
                  </div>
                  <div className="w-12 h-1.5 bg-white/20 group-hover:bg-white/40 rounded-full transition-colors" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsSearchPanelCollapsed(prev => !prev);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 hover:text-white border border-indigo-500/40 hover:border-indigo-400 transition-all shadow-sm cursor-pointer"
                  >
                    {isSearchPanelCollapsed ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Slide Up</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Slide Down</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setMode(mode === 'map_pin' ? 'searching' : 'initial')}
                    className="p-2 text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-xl cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Back</span>
                  </button>
                  <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setSearchTab('standard')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        searchTab === 'standard'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Route Inputs
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTab('ai_places');
                        if (aiPlaces.length === 0) {
                          handleAiPlaceSearch('Top coffee places and historic spots in Kathmandu');
                        }
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        searchTab === 'ai_places'
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                          : 'text-indigo-400 hover:text-white'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Place Search</span>
                    </button>
                  </div>
                </div>

                {/* Tab 1: Standard Route Search Inputs */}
                {searchTab === 'standard' && (
                  <div className="flex flex-col space-y-2.5">
                    {/* Pickup Input */}
                    <div className={`flex items-center gap-3 bg-white/5 rounded-xl p-3 border transition-all ${activeField === 'pickup' ? 'border-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.2)]' : 'border-white/5'}`}>
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0"></div>
                      <input
                        onClick={() => {
                          setMode('searching');
                          setActiveField('pickup');
                        }}
                        autoFocus={mode === 'searching' && activeField === 'pickup'}
                        type="text"
                        placeholder={mode === 'map_pin' && activeField === 'pickup' ? 'Move map to select pickup' : 'Current Location'}
                        value={mode === 'map_pin' && activeField === 'pickup' ? '' : pickupSearch}
                        onChange={(e) => setPickupSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCustomSearch('pickup');
                        }}
                        className={`bg-transparent border-none outline-none text-xs sm:text-sm w-full font-medium ${activeField === 'pickup' ? 'text-white' : 'text-slate-300'}`}
                        readOnly={mode === 'map_pin'}
                      />
                      {mode === 'searching' && activeField === 'pickup' && pickupSearch && (
                        <button type="button" onClick={() => handleCustomSearch('pickup')} disabled={isGeocoding} className="text-slate-400 hover:text-indigo-400 transition-colors p-1 cursor-pointer">
                          {isGeocoding ? <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" /> : <Search className="w-4 h-4" />}
                        </button>
                      )}
                    </div>

                    {/* Destination Input */}
                    <div className={`flex items-center gap-3 bg-white/5 rounded-xl p-3 border transition-all ${activeField === 'dropoff' ? 'border-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.2)]' : 'border-white/5'}`}>
                      <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0"></div>
                      <input
                        onClick={() => {
                          setMode('searching');
                          setActiveField('dropoff');
                        }}
                        autoFocus={mode === 'searching' && activeField === 'dropoff'}
                        type="text"
                        placeholder={mode === 'map_pin' && activeField === 'dropoff' ? 'Move map to select destination' : 'Enter destination'}
                        value={mode === 'map_pin' && activeField === 'dropoff' ? '' : dropoffSearch}
                        onChange={(e) => setDropoffSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCustomSearch('dropoff');
                        }}
                        className={`bg-transparent border-none outline-none text-xs sm:text-sm w-full placeholder:text-slate-500 font-medium ${activeField === 'dropoff' ? 'text-white' : 'text-slate-100'}`}
                        readOnly={mode === 'map_pin'}
                      />
                      {mode === 'searching' && activeField === 'dropoff' && dropoffSearch && (
                        <button type="button" onClick={() => handleCustomSearch('dropoff')} disabled={isGeocoding} className="text-slate-400 hover:text-indigo-400 transition-colors p-1 cursor-pointer">
                          {isGeocoding ? <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" /> : <Search className="w-4 h-4" />}
                        </button>
                      )}
                    </div>

                    {/* Multi-stop support */}
                    {mode === 'searching' && (
                      <div className="flex flex-col space-y-2">
                        {stops.map((stop) => (
                          <div key={stop.id} className="flex items-center gap-2 bg-white/5 rounded-xl p-2 border border-white/5">
                            <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></div>
                            <div className="text-xs text-white truncate flex-1">{stop.name}</div>
                            <button type="button" onClick={() => setStops(stops.filter(s => s.id !== stop.id))} className="text-slate-400 hover:text-red-400 font-bold px-2 cursor-pointer">
                              &times;
                            </button>
                          </div>
                        ))}
                        {stops.length < 3 && (
                          <div className={`flex items-center gap-2 bg-white/5 rounded-xl p-2 border ${activeField === 'stop' ? 'border-purple-500' : 'border-white/5'}`}>
                            <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></div>
                            <input
                              onClick={() => {
                                setMode('searching');
                                setActiveField('stop');
                              }}
                              autoFocus={mode === 'searching' && activeField === 'stop'}
                              type="text"
                              placeholder={stops.length === 0 ? '+ Add a stop (optional)' : '+ Add another stop'}
                              value={stopSearch}
                              onChange={(e) => setStopSearch(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCustomSearch('stop');
                              }}
                              className="bg-transparent border-none outline-none text-xs w-full placeholder:text-slate-500 text-slate-100 font-medium"
                            />
                            {mode === 'searching' && activeField === 'stop' && stopSearch && (
                              <button type="button" onClick={() => handleCustomSearch('stop')} disabled={isGeocoding} className="text-slate-400 hover:text-purple-400 transition-colors p-1 cursor-pointer">
                                {isGeocoding ? <div className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" /> : <Search className="w-3 h-3" />}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 2: AI Place Search Input & Quick Tags */}
                {searchTab === 'ai_places' && (
                  <div className="flex flex-col space-y-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAiPlaceSearch(aiQuery);
                      }}
                      className="flex items-center gap-2 bg-white/5 border border-indigo-500/40 rounded-xl p-2 shadow-inner"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 ml-1" />
                      <input
                        type="text"
                        placeholder="E.g. Great coffee shops in Thamel or Patan temples..."
                        value={aiQuery}
                        onChange={(e) => setAiQuery(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs sm:text-sm w-full text-white placeholder:text-slate-500 font-medium"
                      />
                      <button
                        type="submit"
                        disabled={isAiSearching || !aiQuery.trim()}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer"
                      >
                        {isAiSearching ? 'Searching...' : 'Explore'}
                      </button>
                    </form>

                    {/* Quick Suggestion Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
                      {AI_SUGGESTIONS.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setAiQuery(item);
                            handleAiPlaceSearch(item);
                          }}
                          className="bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white px-2.5 py-1 rounded-full whitespace-nowrap border border-white/5 transition-colors cursor-pointer shrink-0"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Scrollable Content Body */}
              <div
                ref={contentBodyRef}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-4 space-y-3 scrollbar-thin"
              >
                {/* Content Body Slide Controls */}
                <div className="flex items-center justify-between bg-white/[0.04] border border-white/10 rounded-2xl px-3 py-2 text-xs">
                  <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Locations & Results</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => contentBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Top</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSearchPanelCollapsed(true)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 hover:text-white border border-indigo-500/30 transition-colors cursor-pointer"
                    >
                      <ChevronsUpDown className="w-3.5 h-3.5 text-indigo-400" />
                      <span>To Map</span>
                    </button>
                  </div>
                </div>

                {/* Standard Tab Content */}
                {searchTab === 'standard' && (
                  <>
                    {(activeField === 'pickup' ? pickupSearch : activeField === 'dropoff' ? dropoffSearch : stopSearch) && (
                      <button
                        type="button"
                        onClick={() => handleCustomSearch(activeField)}
                        disabled={isGeocoding}
                        className="w-full flex items-center space-x-3.5 p-3 hover:bg-white/5 transition-colors border border-indigo-500/30 rounded-2xl bg-indigo-500/10 text-left cursor-pointer"
                      >
                        <div className="w-9 h-9 bg-indigo-500/20 border border-indigo-500/40 rounded-xl flex items-center justify-center shrink-0">
                          {isGeocoding ? (
                            <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Search className="w-4 h-4 text-indigo-400" />
                          )}
                        </div>
                        <div className="text-left flex-1 min-w-0">
                          <p className="font-semibold text-xs text-slate-200 truncate">
                            Search for "{activeField === 'pickup' ? pickupSearch : activeField === 'dropoff' ? dropoffSearch : stopSearch}"
                          </p>
                          <p className="text-[11px] text-indigo-400 mt-0.5">Find with geocoding</p>
                        </div>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setMode('map_pin')}
                      className="w-full flex items-center space-x-3.5 p-3 hover:bg-white/5 transition-colors border border-white/5 rounded-2xl text-left cursor-pointer group"
                    >
                      <div className="w-9 h-9 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center shrink-0 group-hover:border-indigo-500/40">
                        <MapPin className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-xs text-slate-200">Choose on map</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Pan or drag map to place exact pin</p>
                      </div>
                    </button>

                    <div className="pt-2">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1 mb-2">
                        Suggested Locations
                      </div>
                      <div className="space-y-1.5">
                        {POPULAR_LOCATIONS.map((loc) => (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => {
                              if (activeField === 'pickup') {
                                setCurrentLocation(loc);
                                setActiveField('dropoff');
                              } else {
                                onRouteSelected(currentLocation, loc, stops);
                              }
                            }}
                            className="w-full flex items-center space-x-3.5 p-3 hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 rounded-2xl text-left cursor-pointer group"
                          >
                            <div className="w-9 h-9 bg-indigo-600/10 border border-indigo-500/20 rounded-xl flex items-center justify-center shrink-0 group-hover:border-indigo-500/40">
                              <Clock className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div className="text-left flex-1 min-w-0">
                              <p className="font-semibold text-xs text-slate-200 group-hover:text-white truncate">{loc.name}</p>
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">{loc.address}</p>
                            </div>
                            <Navigation className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* AI Place Search Results Tab */}
                {searchTab === 'ai_places' && (
                  <div className="space-y-4">
                    {isAiSearching && (
                      <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center">
                          <Sparkles className="w-6 h-6 text-indigo-400" />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-white">Searching with Google Grounding...</p>
                          <p className="text-xs text-slate-400 mt-1">Extracting real places, live reviews & coordinates in Nepal</p>
                        </div>
                      </div>
                    )}
                    {!isAiSearching && aiSummary && (
                      <div className="bg-indigo-950/40 border border-indigo-500/30 p-3 rounded-xl text-xs text-indigo-200">
                        {aiSummary}
                      </div>
                    )}
                    {!isAiSearching && aiPlaces.length > 0 && (
                      <div className="space-y-3">
                        {aiPlaces.map((place) => (
                          <AIPlaceCard
                            key={place.id}
                            place={place}
                            onSelectDestination={(loc) => {
                              onRouteSelected(currentLocation, loc, stops);
                            }}
                            onSelectPickup={(loc) => {
                              setCurrentLocation(loc);
                              setPickupSearch(loc.name);
                              setFeedbackNotice(`Pickup set to ${loc.name}`);
                            }}
                          />
                        ))}
                      </div>
                    )}
                    {!isAiSearching && aiPlaces.length === 0 && (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        Type any place or vibe to discover top spots in Kathmandu Valley.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm Map Selection Button (Mode === map_pin) */}
      <AnimatePresence>
        {mode === 'map_pin' && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-6 left-6 right-6 lg:left-8 lg:bottom-8 lg:right-auto lg:w-[460px] z-[2100] pointer-events-auto"
          >
            <button
              type="button"
              onClick={() => {
                const mapLoc: Location = {
                  id: `map_sel_${Date.now()}`,
                  name: activeField === 'pickup' ? 'Selected Map Pickup' : 'Selected Map Destination',
                  address: activeField === 'pickup' ? 'Kathmandu Valley Pickup' : 'Kathmandu Valley Destination',
                  coordinates: [27.712, 85.32]
                };
                if (activeField === 'pickup') {
                  setCurrentLocation(mapLoc);
                  setPickupSearch(mapLoc.name);
                  setMode('searching');
                  setActiveField('dropoff');
                } else {
                  onRouteSelected(currentLocation, mapLoc, stops);
                }
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl tracking-wide shadow-[0_0_30px_rgba(79,70,229,0.5)] transition-all cursor-pointer text-sm"
            >
              {activeField === 'pickup' ? 'CONFIRM PICKUP HERE' : 'CONFIRM DESTINATION HERE'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating 3D Fleet Showcase Modal */}
      {show3DFleetModal && (
        <div className="fixed inset-0 z-[4000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0D0E14] border border-white/10 rounded-3xl max-w-lg w-full p-6 text-left shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShow3DFleetModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-white/5 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                3D Interactive Model
              </span>
              <span className="text-xs text-slate-400">PBR Studio View</span>
            </div>

            <h3 className="text-2xl font-black text-white mb-3">
              {selected3DFleetTier === 'sedan' ? 'Executive Cyber Sedan' : selected3DFleetTier === 'moto' ? 'Cyber Moto Hyper' : 'Luxury Plus SUV'}
            </h3>

            {/* 3D Viewport Box */}
            <div className="w-full h-56 rounded-2xl bg-black/60 border border-white/10 relative overflow-hidden shadow-inner mb-4">
              <MiniVehicle3D
                vehicleType={selected3DFleetTier}
                colorHex={selectedColorHex}
                height="100%"
                autoRotate={true}
                interactive={true}
              />
              <span className="absolute bottom-2 left-3 text-[10px] font-mono text-slate-400 bg-black/60 px-2 py-0.5 rounded">
                Click & Drag to Rotate 360°
              </span>
            </div>

            {/* Tier Switcher Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <button
                type="button"
                onClick={() => setSelected3DFleetTier('hypercar')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selected3DFleetTier === 'hypercar'
                    ? 'bg-gradient-to-r from-amber-500 to-indigo-600 text-white border-amber-400 shadow-md'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                Apex Hypercar
              </button>
              <button
                type="button"
                onClick={() => setSelected3DFleetTier('sedan')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selected3DFleetTier === 'sedan'
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                Executive Sedan
              </button>
              <button
                type="button"
                onClick={() => setSelected3DFleetTier('moto')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selected3DFleetTier === 'moto'
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                Cyber Moto
              </button>
              <button
                type="button"
                onClick={() => setSelected3DFleetTier('suv')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selected3DFleetTier === 'suv'
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                Luxury SUV
              </button>
            </div>

            {/* Color Swatches */}
            <div className="flex items-center justify-between bg-black/40 p-3 rounded-2xl border border-white/5 mb-5 text-xs">
              <span className="text-slate-400 font-medium">Select Finish:</span>
              <div className="flex items-center gap-2">
                {[
                  { name: 'Indigo', hex: 0x6366f1, bg: '#6366f1' },
                  { name: 'Sapphire', hex: 0x2563eb, bg: '#2563eb' },
                  { name: 'Titanium', hex: 0xcbd5e1, bg: '#cbd5e1' },
                  { name: 'Crimson', hex: 0xdc2626, bg: '#dc2626' },
                ].map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColorHex(c.hex)}
                    style={{ backgroundColor: c.bg }}
                    className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                      selectedColorHex === c.hex ? 'border-white scale-125' : 'border-white/30 opacity-70 hover:opacity-100'
                    }`}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShow3DFleetModal(false);
                setMode('searching');
                setActiveField('dropoff');
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3.5 rounded-xl uppercase tracking-wider text-xs transition-all cursor-pointer shadow-lg"
            >
              Select Destination For This Ride
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
