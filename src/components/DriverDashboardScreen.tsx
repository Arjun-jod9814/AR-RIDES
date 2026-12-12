import React, { useState } from 'react';
import { Power, Navigation2, LogOut, User, ShieldCheck } from 'lucide-react';
import { MapPlaceholder } from './MapPlaceholder';

interface DriverDashboardScreenProps {
  driver: any;
  onLogout: () => void;
}

export function DriverDashboardScreen({ driver, onLogout }: DriverDashboardScreenProps) {
  const [isOnline, setIsOnline] = useState(true);

  return (
    <div className="w-full h-[100dvh] bg-[#070709] relative flex flex-col overflow-hidden">
      {/* Map Background */}
      <div className="absolute inset-0 z-0">
        <MapPlaceholder />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 bg-[#0D0E17]/90 backdrop-blur-xl p-4 sm:px-6 flex justify-between items-center border-b border-indigo-500/20 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-indigo-500/50 bg-black/40 shadow-[0_0_15px_rgba(79,70,229,0.3)]">
            {driver?.photoBase64 ? (
              <img src={driver.photoBase64} alt={driver.fullName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="text-slate-400 w-6 h-6" />
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-white font-bold text-base tracking-tight">{driver?.fullName || 'Driver Partner'}</p>
              <span className="text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">{driver?.vehicleModel || 'Executive Vehicle'} · {driver?.licenseNumber || 'BA 2 CHA 1234'}</p>
          </div>
        </div>

        <button 
          type="button"
          onClick={onLogout} 
          className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer border border-white/10"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Online / Offline Status Toggle Bar */}
      <div className="relative z-10 mt-6 mx-auto bg-black/85 backdrop-blur-xl rounded-full p-1.5 flex items-center shadow-2xl border border-white/15">
        <button 
          type="button"
          onClick={() => setIsOnline(false)} 
          className={`px-7 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
            !isOnline 
              ? 'bg-rose-600 text-white shadow-[0_0_20px_rgba(225,29,72,0.4)]' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Offline
        </button>
        <button 
          type="button"
          onClick={() => setIsOnline(true)} 
          className={`px-7 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
            isOnline 
              ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(5,150,105,0.4)]' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Online
        </button>
      </div>

      {/* Bottom Dispatch Status Panel */}
      <div className="relative z-10 mt-auto bg-[#0D0E17]/95 backdrop-blur-2xl rounded-t-[40px] border-t border-x border-white/10 p-8 shadow-[0_-20px_50px_rgba(0,0,0,0.7)] lg:w-[420px] lg:mx-auto lg:rounded-[40px] lg:mb-8">
        {isOnline ? (
          <div className="text-center">
            <div className="w-20 h-20 bg-indigo-500/20 rounded-3xl flex items-center justify-center mx-auto mb-5 border border-indigo-500/40 shadow-[0_0_25px_rgba(99,102,241,0.3)]">
              <Navigation2 className="w-10 h-10 text-indigo-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">Searching Valley Rides...</h3>
            <p className="text-slate-400 text-xs max-w-xs mx-auto leading-relaxed">
              GPS active in Kathmandu Valley. High demand detected near Thamel and Airport corridors.
            </p>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-5 border border-white/10">
              <Power className="w-10 h-10 text-slate-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">You are Offline</h3>
            <p className="text-slate-400 text-xs max-w-xs mx-auto leading-relaxed">
              Switch status to Online when ready to accept executive dispatch requests.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
