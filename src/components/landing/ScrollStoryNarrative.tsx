import React, { useRef, useState, useEffect } from 'react';
import { 
  MapPin, 
  Car, 
  Navigation, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  Clock, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface ScrollStoryNarrativeProps {
  onRequestRide: () => void;
  onSelectRoute?: (origin: string, destination: string) => void;
}

interface StoryStage {
  id: number;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  accentColor: string;
  badge: string;
  telemetry: {
    label: string;
    value: string;
  }[];
}

const STORY_STAGES: StoryStage[] = [
  {
    id: 1,
    step: 'STAGE 01',
    title: 'Discover the Destination',
    subtitle: 'From historic Durbar squares to mountain ridge retreats',
    description:
      'Enter your desired Kathmandu Valley destination or choose from curated heritage routes. Our intelligent dispatch engine instantly identifies the optimal transit corridor and guarantees fixed pricing.',
    icon: MapPin,
    accentColor: '#38BDF8', // Cyan
    badge: 'Precision Geofencing',
    telemetry: [
      { label: 'Active Valley Corridors', value: '48 Nodes' },
      { label: 'Coordinate Accuracy', value: '± 0.5m GPS' },
      { label: 'Peak Route ETA', value: '3.2 mins' },
    ],
  },
  {
    id: 2,
    step: 'STAGE 02',
    title: 'Select a Suitable Vehicle',
    subtitle: 'Four specialized tiers built for Nepal terrain',
    description:
      'Choose between agile Cyber Motos that glide through city traffic, whisper-quiet Executive Sedans for business, or all-terrain Luxury SUVs engineered for Nagarkot and Dhulikhel inclines.',
    icon: Car,
    accentColor: '#6366F1', // Indigo
    badge: 'Tailored Fleet Dispatch',
    telemetry: [
      { label: 'Selected Class', value: 'Executive EV Sedan' },
      { label: 'Cabin Noise Level', value: '< 42 dB Silent' },
      { label: 'Chauffeur Vetting', value: '100% Verified' },
    ],
  },
  {
    id: 3,
    step: 'STAGE 03',
    title: 'Follow the Illuminated Route',
    subtitle: 'Real-time telemetry and 256-bit encrypted corridor tracking',
    description:
      'Watch your vehicle navigate Kathmandu Ring Road and arterial avenues with live telemetry, flight delay auto-synchronization for airport pickups, and automated traffic bypass intelligence.',
    icon: Navigation,
    accentColor: '#F59E0B', // Amber
    badge: 'Dynamic Telemetry',
    telemetry: [
      { label: 'Encryption Protocol', value: '256-Bit TLS' },
      { label: 'Telemetry Ping', value: '60 Hz Live' },
      { label: 'Surge Algorithm', value: 'Surge-Free 0%' },
    ],
  },
  {
    id: 4,
    step: 'STAGE 04',
    title: 'Arrive at the Destination',
    subtitle: 'Seamless, contactless arrival with zero unexpected fees',
    description:
      'Step out with luggage assistance, automated receipt delivery, and versatile payment via Fonepay QR, Card, or in-app wallet. Every ride concludes with our concierge quality guarantee.',
    icon: CheckCircle2,
    accentColor: '#10B981', // Emerald
    badge: 'VIP Guaranteed Arrival',
    telemetry: [
      { label: 'Payment Options', value: 'QR, Cash, Card' },
      { label: 'Rating Standard', value: '4.95 ★ Tier' },
      { label: 'Guaranteed Fare', value: '100% Fixed' },
    ],
  },
];

export function ScrollStoryNarrative({ onRequestRide }: ScrollStoryNarrativeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const scrollContainer = document.getElementById('landing-scroll-container') || window;

    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Calculate how far through the sticky container the user has scrolled
      const totalScrollableDistance = rect.height - windowHeight;
      const currentScroll = -rect.top;

      if (totalScrollableDistance > 0) {
        const rawProgress = Math.min(Math.max(currentScroll / totalScrollableDistance, 0), 1);
        setProgress(rawProgress);

        // Map to 4 discrete stages
        const stageIndex = Math.min(Math.floor(rawProgress * 4), 3);
        setActiveStageIndex(stageIndex);
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const activeStage = STORY_STAGES[activeStageIndex];
  const Icon = activeStage.icon;

  const scrollToStage = (index: number) => {
    if (!containerRef.current) return;
    const scrollContainer = document.getElementById('landing-scroll-container');
    const containerTop = containerRef.current.offsetTop;
    const sectionHeight = containerRef.current.offsetHeight - window.innerHeight;
    const targetScroll = containerTop + (index / 3) * sectionHeight;

    if (scrollContainer) {
      scrollContainer.scrollTo({ top: targetScroll, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={containerRef}
      id="story-section"
      className="relative w-full h-[220vh] scroll-mt-20"
    >
      {/* Sticky Presentation Viewport */}
      <div className="sticky top-20 sm:top-24 w-full h-[calc(100vh-6rem)] min-h-[580px] max-h-[820px] flex items-center justify-center p-2 sm:p-4">
        <div className="w-full max-w-6xl mx-auto rounded-3xl bg-[#090A11]/90 backdrop-blur-2xl border border-white/10 shadow-[0_25px_80px_rgba(0,0,0,0.85)] p-5 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden text-left">
          
          {/* Ambient Lighting Background Wash */}
          <div
            style={{ backgroundColor: activeStage.accentColor }}
            className="absolute -top-32 -right-32 w-96 h-96 rounded-full blur-[120px] opacity-20 pointer-events-none transition-all duration-700"
          />

          {/* Top Bar: Section Title + Interactive Stage Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-indigo-400 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>The AR-RIDES Journey Protocol</span>
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight">
                Scroll-Driven Transportation Story
              </h2>
            </div>

            {/* Stepper Navigation Pills */}
            <div className="flex items-center gap-1.5 sm:gap-2 bg-black/60 p-1 rounded-2xl border border-white/10">
              {STORY_STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => scrollToStage(idx)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-white/15 text-white border border-white/20 shadow-md'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <span>0{stage.id}</span>
                    <span className="hidden md:inline">{stage.title.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Middle Content Area: Dual-Column Narrative & Interactive Visualization */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6 relative z-10 my-auto">
            
            {/* Left Column: Stage Copy & Telemetry */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3">
                <span
                  style={{
                    backgroundColor: `${activeStage.accentColor}20`,
                    borderColor: `${activeStage.accentColor}50`,
                    color: activeStage.accentColor,
                  }}
                  className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-widest uppercase border"
                >
                  {activeStage.step}
                </span>
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">
                  {activeStage.badge}
                </span>
              </div>

              <div>
                <h3 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.1]">
                  {activeStage.title}
                </h3>
                <p className="text-sm sm:text-base font-medium text-indigo-300/90 mt-2">
                  {activeStage.subtitle}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                {activeStage.description}
              </p>

              {/* Real-time Telemetry Grid */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                {activeStage.telemetry.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-black/40 border border-white/5 backdrop-blur-md"
                  >
                    <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                    <p className="text-xs sm:text-sm font-black text-white font-mono mt-0.5 truncate">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onRequestRide}
                  className="py-3 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(79,70,229,0.4)] border border-indigo-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Experience This Stage · Book Ride</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Column: Visual Stage Graphic Representation */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="w-full max-w-md aspect-square rounded-3xl bg-gradient-to-br from-[#121422] to-[#0A0B12] border border-white/10 p-6 sm:p-8 flex flex-col justify-between relative shadow-2xl overflow-hidden group">
                
                {/* Visual Canvas Grid Lines */}
                <div 
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />

                {/* Top Corner Stage Indicator */}
                <div className="flex items-center justify-between relative z-10">
                  <div
                    style={{ backgroundColor: `${activeStage.accentColor}25` }}
                    className="w-12 h-12 rounded-2xl flex items-center justify-center border border-white/10"
                  >
                    <Icon className="w-6 h-6" style={{ color: activeStage.accentColor }} />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 tracking-widest uppercase">
                    Stage {activeStage.id} of 4
                  </span>
                </div>

                {/* Center Dynamic Graphic per stage */}
                <div className="my-auto py-4 relative z-10 flex flex-col items-center text-center">
                  {activeStageIndex === 0 && (
                    <div className="space-y-3 w-full">
                      <div className="w-20 h-20 rounded-full border-2 border-dashed border-cyan-400/60 flex items-center justify-center mx-auto animate-[spin_12s_linear_infinite]">
                        <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-cyan-400" />
                        </div>
                      </div>
                      <p className="text-xs font-mono text-slate-300">
                        LAT 27.7172° N · LNG 85.3240° E
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Kathmandu Valley Master Grid Online
                      </p>
                    </div>
                  )}

                  {activeStageIndex === 1 && (
                    <div className="space-y-3 w-full">
                      <div className="w-full py-4 px-5 rounded-2xl bg-white/5 border border-indigo-500/30 text-left">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-white uppercase">Executive Sedan</span>
                          <span className="text-xs font-mono text-emerald-400 font-bold">Rs. 250 Base</span>
                        </div>
                        <p className="text-[11px] text-slate-400">Whisper-quiet electric cabin · 4 Seats</p>
                      </div>
                      <div className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-white/5 text-left flex justify-between items-center text-[11px] text-slate-300">
                        <span>Cyber Moto (Zero Traffic)</span>
                        <span className="font-mono text-amber-400">Rs. 90 Base</span>
                      </div>
                    </div>
                  )}

                  {activeStageIndex === 2 && (
                    <div className="space-y-4 w-full">
                      <div className="relative w-full h-16 flex items-center justify-between px-4">
                        {/* Illuminated animated route track */}
                        <div className="absolute left-6 right-6 h-1 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-amber-400 via-indigo-500 to-cyan-400 rounded-full transition-all duration-300" 
                            style={{ width: `${Math.min(progress * 130, 100)}%` }}
                          />
                        </div>
                        <div className="w-8 h-8 rounded-full bg-indigo-600 border border-indigo-400 flex items-center justify-center text-white z-10 text-[10px] font-bold">
                          A
                        </div>
                        <div className="w-8 h-8 rounded-full bg-cyan-600 border border-cyan-400 flex items-center justify-center text-white z-10 text-[10px] font-bold animate-pulse">
                          B
                        </div>
                      </div>
                      <p className="text-xs font-mono text-amber-300">
                        Corridor Active · Ring Road Arterial Bypass
                      </p>
                    </div>
                  )}

                  {activeStageIndex === 3 && (
                    <div className="space-y-3 w-full">
                      <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <p className="text-sm font-bold text-white">
                        Destination Reached in Style
                      </p>
                      <p className="text-xs font-mono text-slate-400">
                        Receipt Generated · 100% Fixed Fare Confirmed
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Step Indicator Bar */}
                <div className="w-full space-y-1.5 relative z-10">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>PROGRESS</span>
                    <span>{Math.round(progress * 100)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${progress * 100}%`,
                        backgroundColor: activeStage.accentColor,
                      }}
                      className="h-full rounded-full transition-all duration-150"
                    />
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Bottom Footer Telemetry Bar within Sticky Box */}
          <div className="pt-4 border-t border-white/5 flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-400 gap-2 relative z-10">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>Scroll to transition through the 4 stages</span>
            </span>
            <span>Kathmandu Valley Precision Dispatch Network</span>
          </div>

        </div>
      </div>
    </section>
  );
}
