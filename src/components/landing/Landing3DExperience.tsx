import React, { useState } from 'react';
import { LandingHeader } from './LandingHeader';
import { CinematicHeroVideo } from './CinematicHeroVideo';
import { ScrollStoryNarrative } from './ScrollStoryNarrative';
import { HolographicTiltCard, HolographicRoute } from './HolographicTiltCard';
import { FleetShowcaseStrip } from './FleetShowcaseStrip';
import { useLandingScroll } from './useLandingScroll';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Smartphone, 
  X, 
  Plane, 
  CheckCircle, 
  Flame,
  Zap,
  MapPin,
  Clock,
  Compass,
  CarFront
} from 'lucide-react';
import { Location } from '../../types';

interface Landing3DExperienceProps {
  onRequestRide: () => void;
  onDriveWithUs: () => void;
  onSelectRoute: (pickup: Location, dropoff: Location) => void;
}

export function Landing3DExperience({
  onRequestRide,
  onDriveWithUs,
  onSelectRoute,
}: Landing3DExperienceProps) {
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'ios' | 'android' | 'desktop'>('android');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  // Real-time scroll state tracked on #landing-scroll-container
  const { scrollY, progress } = useLandingScroll('landing-scroll-container');

  // Pre-configured signature luxury routes in Kathmandu Valley
  const HOLOGRAPHIC_ROUTES: HolographicRoute[] = [
    {
      id: 'route-airport',
      name: 'Thamel — Airport VIP Express',
      tag: 'Most Popular',
      origin: 'Thamel Tourism Hub, Kathmandu',
      destination: "Tribhuvan Int'l Airport (TIA) Departures",
      distanceKm: 6.8,
      durationMin: 18,
      fareNpr: 650,
      vehicleClass: 'Executive Sedan',
      accentColor: '#6366F1', // Indigo
      pickupLocation: {
        id: 'thamel-core',
        name: 'Thamel Tourism Hub',
        address: 'Thamel Marg, Ward 26, Kathmandu',
        coordinates: [27.7154, 85.3123],
      },
      dropoffLocation: {
        id: 'tia-terminal',
        name: "Tribhuvan Int'l Airport (TIA)",
        address: 'International Terminal Departures, Ring Road',
        coordinates: [27.6984, 85.3592],
      },
    },
    {
      id: 'route-patan',
      name: 'Patan Durbar — New Road Core',
      tag: 'Rapid Transit',
      origin: 'Patan Durbar Square, Lalitpur',
      destination: 'New Road & Durbarmarg Hub',
      distanceKm: 4.5,
      durationMin: 12,
      fareNpr: 220,
      vehicleClass: 'Cyber Moto',
      accentColor: '#F59E0B', // Amber
      pickupLocation: {
        id: 'patan-durbar',
        name: 'Patan Durbar Square',
        address: 'Mangalbazar, Lalitpur Metropolitan City',
        coordinates: [27.6744, 85.3260],
      },
      dropoffLocation: {
        id: 'new-road',
        name: 'New Road Gate',
        address: 'New Road, Kathmandu Central Hub',
        coordinates: [27.7045, 85.3134],
      },
    },
    {
      id: 'route-nagarkot',
      name: 'Boudhanath — Nagarkot Hilltop VIP',
      tag: 'Scenic & Luxury',
      origin: 'Boudhanath Stupa Main Gate',
      destination: 'Nagarkot Panoramic Resort Ridge',
      distanceKm: 24.5,
      durationMin: 48,
      fareNpr: 2250,
      vehicleClass: 'Luxury Plus SUV',
      accentColor: '#38BDF8', // Cyan
      pickupLocation: {
        id: 'boudha-stupa',
        name: 'Boudhanath Stupa Gate',
        address: 'Boudha Roundabout, Kathmandu',
        coordinates: [27.7215, 85.3620],
      },
      dropoffLocation: {
        id: 'nagarkot-ridge',
        name: 'Nagarkot Luxury Ridge',
        address: 'Nagarkot Hill Station Road, Bhaktapur',
        coordinates: [27.7172, 85.5200],
      },
    },
  ];

  const handleRouteCardClick = (route: HolographicRoute) => {
    setSelectedRouteId(route.id);
    onSelectRoute(route.pickupLocation, route.dropoffLocation);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-transparent text-slate-100 overflow-x-hidden selection:bg-indigo-500 selection:text-white">
      {/* Fixed Executive Navigation Header */}
      <LandingHeader
        onRequestRide={onRequestRide}
        onDriveWithUs={onDriveWithUs}
        onNavigateSection={scrollToSection}
      />

      {/* SECTION A: Cinematic Video Hero Experience */}
      <section id="hero-section" className="relative w-full">
        <CinematicHeroVideo
          onRequestRide={onRequestRide}
          onExploreFleet={() => scrollToSection('story-section')}
          scrollProgress={progress}
          scrollY={scrollY}
        />
      </section>

      {/* Main Page Editorial Container */}
      <main className="relative z-10 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center">
        
        {/* SECTION B: Pinned / Sticky Scroll-Story Transportation Narrative */}
        <ScrollStoryNarrative
          onRequestRide={onRequestRide}
          onSelectRoute={() => scrollToSection('routes-section')}
        />

        {/* SECTION C: Signature Kathmandu Valley 3D Corridors */}
        <section id="routes-section" className="w-full py-16 scroll-mt-24 text-left">
          <div className="mb-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-full text-indigo-300 text-xs font-semibold mb-3">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Tactile 3D Tilt Cards — Cursor & Gyro Reactive</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              Signature Valley Corridors
            </h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Hover and tilt over the route cards to inspect live telemetry. Tap any card to pre-fill the trip and confirm booking instantly.
            </p>
          </div>

          {/* 3D Tilt Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 w-full">
            {HOLOGRAPHIC_ROUTES.map((route, index) => (
              <HolographicTiltCard
                key={route.id}
                route={route}
                index={index}
                isSelected={selectedRouteId === route.id}
                onSelectRoute={handleRouteCardClick}
              />
            ))}
          </div>
        </section>

        {/* SECTION D: Fleet Experience (All 4 Official Categories) */}
        <section className="w-full">
          <FleetShowcaseStrip onSelectCategory={() => onRequestRide()} />
        </section>

        {/* SECTION E: Safety, Airport VIP Fast-Track & Concierge Dispatch */}
        <section id="safety-section" className="w-full py-16 scroll-mt-24">
          <div className="rounded-3xl bg-gradient-to-r from-indigo-950/40 via-[#0E0F17] to-blue-950/30 border border-indigo-500/30 p-6 sm:p-10 lg:p-12 relative overflow-hidden text-left shadow-2xl">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
              <div>
                <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full text-emerald-300 text-xs font-semibold mb-4">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>VIP Standard Security</span>
                </div>
                <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
                  Airport Fast-Track & <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-300">
                    Night Concierge Dispatch
                  </span>
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                  Arriving late at Tribhuvan International Airport or heading across the valley after midnight? 
                  Our vetted executive chauffeurs meet you at terminal arrivals with flight delay auto-sync and luggage assistance.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 font-medium">Flight auto-tracking & sync</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 font-medium">Bilingual executive drivers</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 font-medium">100% Fixed zero surge rate</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 font-medium">24/7 Live Concierge Line</span>
                  </div>
                </div>
              </div>

              <div className="bg-black/60 border border-white/10 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                      <Plane className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">TIA Airport VIP Meet & Greet</p>
                      <p className="text-[10px] text-slate-400">International & Domestic Terminals</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                    Available 24/7
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Driver Verification</span>
                    <span className="text-white font-mono">100% Background Screened</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Vehicle Sanitization</span>
                    <span className="text-white font-mono">Pre-Trip Certified</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Payment Protocol</span>
                    <span className="text-white font-mono">Fonepay QR, Cash, Card, or In-App</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onRequestRide}
                  className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/25"
                >
                  <span>Book Airport VIP Transfer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION F: Multi-Platform Native Installation (PWA) */}
        <section className="w-full py-12 text-center">
          <div className="max-w-2xl mx-auto mb-8">
            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2">
              Access AR-RIDES On Any Device
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Install natively on iOS, Android, macOS, or Windows for 1-tap bookings without app store downloads.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <button
              type="button"
              onClick={() => {
                setActivePlatform('desktop');
                setShowInstallGuide(true);
              }}
              className="flex items-center gap-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 p-4 rounded-2xl transition-all group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-black/50 flex items-center justify-center text-slate-300 group-hover:text-white transition-colors border border-white/10 shrink-0">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M2 3.8l7.3-1v8.8H2V3.8zm8.2-1.2l9.8-1.4v9.9h-9.8V2.6zm-8.2 10h7.3v8.8l-7.3-1v-7.8zm8.2 0h9.8v9.9l-9.8-1.4v-8.5z"/></svg>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Install on</p>
                <p className="text-xs font-bold text-slate-200 group-hover:text-white truncate">Windows PC</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePlatform('desktop');
                setShowInstallGuide(true);
              }}
              className="flex items-center gap-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 p-4 rounded-2xl transition-all group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-black/50 flex items-center justify-center text-slate-300 group-hover:text-white transition-colors border border-white/10 shrink-0">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.04 2.26-.79 3.59-.76 1.05.02 1.95.43 2.65 1.09-2.4 1.48-1.9 4.69.58 5.76-.7 1.83-1.6 3.8-2.9 5.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.3 2.4-2.03 4.38-3.74 4.25z"/></svg>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Install on</p>
                <p className="text-xs font-bold text-slate-200 group-hover:text-white truncate">macOS</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePlatform('android');
                setShowInstallGuide(true);
              }}
              className="flex items-center gap-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 p-4 rounded-2xl transition-all group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-black/50 flex items-center justify-center text-slate-300 group-hover:text-white transition-colors border border-white/10 shrink-0">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.52 11.23l1.88-3.25c.08-.14.03-.32-.11-.4a.3.3 0 00-.4.11l-1.9 3.29A9.9 9.9 0 0012 9.9c-1.96 0-3.78.5-5.38 1.36L4.7 7.95a.3.3 0 00-.4-.11c-.15.08-.19.26-.11.4l1.88 3.25C3.39 13.06 1.63 15.74 1.2 18.9h21.6c-.43-3.16-2.19-5.84-4.88-7.67zM8.2 16.5a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4zm7.6 0a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4z"/></svg>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Add to</p>
                <p className="text-xs font-bold text-slate-200 group-hover:text-white truncate">Android</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePlatform('ios');
                setShowInstallGuide(true);
              }}
              className="flex items-center gap-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 p-4 rounded-2xl transition-all group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-black/50 flex items-center justify-center text-slate-300 group-hover:text-white transition-colors border border-white/10 shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Add to</p>
                <p className="text-xs font-bold text-slate-200 group-hover:text-white truncate">iPhone / iPad</p>
              </div>
            </button>
          </div>
        </section>

        {/* SECTION G: Final Cinematic Call to Action */}
        <section className="w-full py-16 text-center">
          <div className="rounded-3xl bg-gradient-to-b from-[#111322] to-[#080911] border border-white/10 p-8 sm:p-14 relative overflow-hidden shadow-2xl">
            {/* Ambient Radial Wash */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-r from-indigo-600/20 via-cyan-500/20 to-purple-600/20 blur-[100px] pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Next-Generation Ride-Hailing</span>
              </div>

              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08]">
                Your Next Journey{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-indigo-300 to-sky-400">
                  Starts Here.
                </span>
              </h2>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
                Experience precision arrival times, zero surge guarantees, and elite executive service across Kathmandu, Lalitpur, and Bhaktapur.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onRequestRide}
                  className="py-4 px-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_35px_rgba(79,70,229,0.5)] border border-indigo-400/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2.5 cursor-pointer group"
                >
                  <span>Request a Ride</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={onDriveWithUs}
                  className="py-4 px-7 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/15 text-xs sm:text-sm font-bold uppercase tracking-wider backdrop-blur-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Drive With Us</span>
                  <CarFront className="w-4 h-4 text-cyan-400" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Footer */}
        <footer className="w-full max-w-5xl my-8 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">AR-RIDES</span>
            <span>·</span>
            <span>Kathmandu Valley Luxury Mobility Network</span>
          </div>
          <p className="uppercase tracking-widest text-[11px]">
            Nepal · 3D PBR WebGL & Real-time Telemetry
          </p>
        </footer>
      </main>

      {/* Standalone Installation Modal */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#12131A] border border-white/10 rounded-3xl max-w-md w-full p-6 text-left shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-white/5 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">Install AR-RIDES App</h3>
                <p className="text-xs text-slate-400">Launch directly from your home screen</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-slate-300 bg-white/5 p-4 rounded-2xl border border-white/5">
              <p className="font-medium text-white">Quick steps to install:</p>
              {activePlatform === 'ios' ? (
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  <li>Tap the <strong className="text-indigo-300">Share</strong> icon at the bottom of Safari.</li>
                  <li>Scroll down and select <strong className="text-indigo-300">"Add to Home Screen"</strong>.</li>
                  <li>Tap <strong className="text-indigo-300">Add</strong> in the top right.</li>
                </ol>
              ) : (
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  <li>Tap the browser menu (three dots icon in Chrome or Edge).</li>
                  <li>Select <strong className="text-indigo-300">"Install app"</strong> or <strong className="text-indigo-300">"Add to Home screen"</strong>.</li>
                  <li>Confirm installation to launch full-screen anytime.</li>
                </ol>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setShowInstallGuide(false);
                onRequestRide();
              }}
              className="mt-5 w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3.5 rounded-xl transition-all cursor-pointer text-center text-xs uppercase tracking-wider"
            >
              Launch Web App Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
