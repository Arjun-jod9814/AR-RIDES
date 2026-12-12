import React, { useState, useRef, useCallback } from 'react';
import { Navigation2, ArrowRight, Clock, Zap, ShieldCheck, Check } from 'lucide-react';
import { Location } from '../../types';

export interface HolographicRoute {
  id: string;
  name: string;
  tag: string;
  origin: string;
  destination: string;
  distanceKm: number;
  durationMin: number;
  fareNpr: number;
  vehicleClass: string;
  accentColor: string; // e.g. '#6366F1' | '#38BDF8' | '#F59E0B'
  pickupLocation: Location;
  dropoffLocation: Location;
}

interface HolographicTiltCardProps {
  route: HolographicRoute;
  onSelectRoute: (route: HolographicRoute) => void;
  index: number;
  isSelected?: boolean;
}

export function HolographicTiltCard({ route, onSelectRoute, index, isSelected = false }: HolographicTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation pitch and roll (range approx -10deg to +10deg)
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    // Specular glare position (percentage 0 to 100)
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTilt({
      rotateX,
      rotateY,
      glareX,
      glareY,
      opacity: 0.8,
    });
  }, []);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({
      rotateX: 0,
      rotateY: 0,
      glareX: 50,
      glareY: 50,
      opacity: 0,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectRoute(route);
    }
  };

  return (
    <div
      style={{ perspective: 1200 }}
      className="relative group w-full"
    >
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => onSelectRoute(route)}
        onKeyDown={handleKeyDown}
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) ${
            isHovered ? 'scale3d(1.025, 1.025, 1.025) translateY(-6px)' : 'scale3d(1, 1, 1)'
          }`,
          transition: isHovered
            ? 'transform 0.1s cubic-bezier(0.2, 0, 0, 1)'
            : 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
          transformStyle: 'preserve-3d',
        }}
        className={`relative cursor-pointer rounded-3xl p-6 lg:p-7 text-left shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 active:scale-[0.98] ${
          isSelected
            ? 'bg-[#111322] border-2 border-indigo-400 shadow-[0_0_35px_rgba(99,102,241,0.35)]'
            : 'bg-[#0D0E14]/90 backdrop-blur-xl border border-white/10 hover:border-indigo-500/50'
        }`}
      >
        {/* Dynamic Specular Glare Overlay */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle 320px at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.22), rgba(99, 102, 241, 0.15) 40%, transparent 80%)`,
            opacity: tilt.opacity,
            transition: 'opacity 0.25s ease',
          }}
          className="pointer-events-none absolute inset-0 z-30 mix-blend-overlay"
        />

        {/* Ambient Corner Glow */}
        <div
          style={{ backgroundColor: route.accentColor }}
          className="absolute -top-14 -right-14 w-36 h-36 rounded-full blur-3xl opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity"
        />

        {/* Top Badges & Tag (3D Raised Layer) */}
        <div
          style={{ transform: 'translateZ(26px)' }}
          className="flex items-center justify-between mb-5"
        >
          <div className="flex items-center gap-2">
            <span
              style={{
                borderColor: `${route.accentColor}55`,
                color: route.accentColor,
                backgroundColor: `${route.accentColor}18`,
              }}
              className="text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border shadow-sm flex items-center gap-1.5"
            >
              <Zap className="w-3 h-3" />
              {route.tag}
            </span>
            <span className="text-[11px] text-slate-400 font-medium bg-white/5 border border-white/5 px-2.5 py-1 rounded-full">
              {route.vehicleClass}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Guaranteed Rate</span>
          </div>
        </div>

        {/* Route Title & Origin-Destination Visual (3D Layer) */}
        <div style={{ transform: 'translateZ(34px)' }} className="space-y-3 mb-6">
          <h3 className="text-xl font-black tracking-tight text-white group-hover:text-indigo-200 transition-colors flex items-center justify-between">
            <span>{route.name}</span>
            <ArrowRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1.5 transition-transform" />
          </h3>

          {/* Connected Waypoint Visualization */}
          <div className="bg-black/50 border border-white/5 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Pickup</p>
                <p className="text-xs font-semibold text-slate-200 truncate">{route.origin}</p>
              </div>
            </div>

            <div className="ml-1 pl-3 border-l border-dashed border-indigo-500/40 py-0.5">
              <div className="text-[10px] font-mono text-indigo-400/90 flex items-center gap-1.5">
                <Navigation2 className="w-3 h-3 rotate-45" />
                <span>Express Corridor</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Dropoff</p>
                <p className="text-xs font-semibold text-slate-200 truncate">{route.destination}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Telemetry Strip (Distance, Duration, Estimated Price) */}
        <div
          style={{ transform: 'translateZ(28px)' }}
          className="pt-4 border-t border-white/10 flex items-center justify-between"
        >
          <div className="flex items-center gap-4 text-xs font-mono text-slate-300">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-sans">Distance</p>
              <p className="font-bold text-white tabular-nums">{route.distanceKm} km</p>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-sans flex items-center gap-1">
                <Clock className="w-3 h-3 text-indigo-400" />
                <span>Est. ETA</span>
              </p>
              <p className="font-bold text-white tabular-nums">~{route.durationMin} mins</p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Fixed Fare</p>
            <div className="text-xl font-black tracking-tight text-white flex items-baseline justify-end gap-1">
              <span className="text-xs font-bold text-indigo-400 font-mono">NPR</span>
              <span className="tabular-nums font-mono text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-200">
                {route.fareNpr.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button inside Card (3D Elevated Layer) */}
        <div style={{ transform: 'translateZ(38px)' }} className="mt-5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectRoute(route);
            }}
            className="w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider bg-white/10 hover:bg-indigo-600 text-white border border-white/10 hover:border-indigo-400/50 shadow-lg transition-all flex items-center justify-center gap-2 group/btn cursor-pointer"
          >
            <span>{isSelected ? 'Route Selected' : 'Pre-select & Confirm Route'}</span>
            {isSelected ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
