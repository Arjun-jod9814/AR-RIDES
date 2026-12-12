import React, { useState } from 'react';
import { Bike, CarFront, Shield, Package, Sparkles, CheckCircle2, Gauge, Users, ArrowRight, Zap } from 'lucide-react';

interface FleetShowcaseStripProps {
  onSelectCategory?: (tier: string) => void;
}

export function FleetShowcaseStrip({ onSelectCategory }: FleetShowcaseStripProps) {
  const [activeTier, setActiveTier] = useState<string>('sedan');

  const fleet = [
    {
      id: 'moto',
      name: 'Cyber Moto',
      category: 'Two-Wheeler Agility',
      badge: 'Zero Traffic Wait',
      icon: Bike,
      accent: 'from-amber-500/20 to-orange-500/10',
      borderAccent: 'border-amber-400/50',
      glowColor: 'rgba(245, 158, 11, 0.25)',
      iconColor: 'text-amber-400',
      capacity: '1 Passenger',
      speedTag: 'Fastest in Kathmandu Core',
      features: [
        'High-agility valley filtering',
        'Verified sanitized helmet',
        'Express alleyway navigation',
        'Sub-3 min dispatch ETA',
      ],
      startingNpr: 'Rs. 90',
      recommendedFor: 'Solo commuters, rapid rush-hour meetings',
    },
    {
      id: 'sedan',
      name: 'Executive Sedan',
      category: 'VIP Business Class',
      badge: 'Signature Comfort',
      icon: CarFront,
      accent: 'from-indigo-500/25 to-blue-600/10',
      borderAccent: 'border-indigo-400/60',
      glowColor: 'rgba(99, 102, 241, 0.3)',
      iconColor: 'text-indigo-400',
      capacity: '4 Passengers',
      speedTag: 'Whisper-Quiet Electric Cabins',
      features: [
        'Dual-zone climate AC',
        'Device fast-chargers onboard',
        'Top-rated 4.95+ executive driver',
        'Complimentary bottled water',
      ],
      startingNpr: 'Rs. 250',
      recommendedFor: 'Airport pickups, diplomatic & executive travel',
    },
    {
      id: 'suv',
      name: 'Luxury Plus SUV',
      category: 'All-Terrain Executive',
      badge: 'Valley & Hill Escapes',
      icon: Shield,
      accent: 'from-sky-500/20 to-indigo-500/10',
      borderAccent: 'border-sky-400/50',
      glowColor: 'rgba(56, 189, 248, 0.25)',
      iconColor: 'text-sky-400',
      capacity: '6 Passengers · 4 Bags',
      speedTag: 'All-Terrain AWD Power',
      features: [
        '4 Large suitcase capacity',
        'Nagarkot & Dhulikhel certified',
        'Executive rear privacy glass',
        'Spacious leather captain seats',
      ],
      startingNpr: 'Rs. 550',
      recommendedFor: 'Families, mountain getaways, hotel group transfers',
    },
    {
      id: 'courier',
      name: 'Rapid Courier',
      category: 'Same-Hour Logistics',
      badge: 'Sub-30m Dispatch',
      icon: Package,
      accent: 'from-emerald-500/20 to-teal-500/10',
      borderAccent: 'border-emerald-400/50',
      glowColor: 'rgba(16, 185, 129, 0.25)',
      iconColor: 'text-emerald-400',
      capacity: 'Up to 20kg parcel',
      speedTag: 'Encrypted Point-to-Point',
      features: [
        'Photo proof of delivery',
        'OTP security verification',
        'Direct contactless handoff',
        'Instant digital receipt',
      ],
      startingNpr: 'Rs. 120',
      recommendedFor: 'Legal documents, urgent parcels, tech retail',
    },
  ];

  const currentVehicle = fleet.find((v) => v.id === activeTier) || fleet[1];

  return (
    <div id="fleet-section" className="w-full max-w-7xl mx-auto py-12 scroll-mt-24 text-left">
      {/* Header & Philosophy */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-full text-indigo-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Curated Kathmandu Valley Fleet</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
            Precision Vehicles.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-400 to-cyan-300">
              Tailored For Every Journey.
            </span>
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 max-w-sm font-medium leading-relaxed">
          Every vehicle is thoroughly inspected, GPS telemetry verified, and driven by vetted chauffeurs across Nepal.
        </p>
      </div>

      {/* Fleet Cards Grid (All 4 Required Categories) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {fleet.map((vehicle) => {
          const Icon = vehicle.icon;
          const isSelected = activeTier === vehicle.id;
          return (
            <div
              key={vehicle.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setActiveTier(vehicle.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setActiveTier(vehicle.id);
                }
              }}
              style={{
                boxShadow: isSelected ? `0 15px 40px ${vehicle.glowColor}` : undefined,
              }}
              className={`relative rounded-3xl p-6 text-left transition-all duration-300 cursor-pointer overflow-hidden border focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                isSelected
                  ? `bg-[#12131F] ${vehicle.borderAccent} scale-[1.02]`
                  : 'bg-[#0D0E13]/85 border-white/10 hover:border-white/20 hover:bg-[#111219]'
              }`}
            >
              {/* Background gradient wash */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${vehicle.accent} pointer-events-none transition-opacity ${
                  isSelected ? 'opacity-70' : 'opacity-20 hover:opacity-40'
                }`}
              />

              {/* Icon & Category Badge */}
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-black/60 border border-white/10 ${vehicle.iconColor} shadow-md`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                  {vehicle.badge}
                </span>
              </div>

              {/* Title & Speed Tag */}
              <div className="relative z-10 mb-4">
                <p className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">
                  {vehicle.category}
                </p>
                <h3 className="text-xl font-black text-white">{vehicle.name}</h3>
                <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-1 font-medium">
                  <Gauge className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{vehicle.speedTag}</span>
                </p>
              </div>

              {/* Key Specs Card */}
              <div className="relative z-10 bg-black/50 border border-white/5 rounded-2xl p-3 mb-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Capacity</span>
                  </span>
                  <span className="font-semibold text-slate-200">{vehicle.capacity}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Base Rate</span>
                  </span>
                  <span className="font-bold text-emerald-400 font-mono text-sm">{vehicle.startingNpr}</span>
                </div>
              </div>

              {/* Feature Bullets */}
              <ul className="relative z-10 space-y-2 mb-5">
                {vehicle.features.map((feat, i) => (
                  <li key={i} className="text-[11px] text-slate-300 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="leading-tight">{feat}</span>
                  </li>
                ))}
              </ul>

              {/* Book Button */}
              <div className="relative z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTier(vehicle.id);
                    onSelectCategory?.(vehicle.id);
                  }}
                  className={`w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white border border-indigo-400/50'
                      : 'bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white border border-white/10'
                  }`}
                >
                  <span>{isSelected ? 'Book This Category' : 'Select Tier'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Vehicle Deep-Dive Spotlight Bar */}
      <div className="w-full bg-[#0D0F19]/90 border border-white/10 rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
            {React.createElement(currentVehicle.icon, { className: 'w-6 h-6' })}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Active Selection:
              </span>
              <span className="text-sm font-black text-white">{currentVehicle.name}</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Ideal for: <span className="text-slate-300">{currentVehicle.recommendedFor}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-mono uppercase text-slate-400">Starting Fare</p>
            <p className="text-lg font-black text-emerald-400 font-mono">{currentVehicle.startingNpr}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory?.(currentVehicle.id)}
            className="w-full md:w-auto py-3 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(79,70,229,0.4)] border border-indigo-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>Hail {currentVehicle.name} Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
