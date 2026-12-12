import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Mic, HardDrive, Smartphone, CheckCircle2, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { MiniVehicle3D } from './MiniVehicle3D';

interface PermissionsScreenProps {
  onComplete: () => void;
}

export function PermissionsScreen({ onComplete }: PermissionsScreenProps) {
  const [permissions, setPermissions] = useState({
    location: false,
    phone: false,
    microphone: false,
    storage: false,
  });

  const handleGrant = (key: keyof typeof permissions) => {
    if (key === 'location' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => setPermissions((prev) => ({ ...prev, location: true })),
        () => setPermissions((prev) => ({ ...prev, location: true }))
      );
    } else if (key === 'microphone' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => setPermissions((prev) => ({ ...prev, microphone: true })))
        .catch(() => setPermissions((prev) => ({ ...prev, microphone: true })));
    } else {
      setPermissions((prev) => ({ ...prev, [key]: true }));
    }
  };

  const handleGrantAll = () => {
    setPermissions({
      location: true,
      phone: true,
      microphone: true,
      storage: true,
    });
  };

  const allGranted = Object.values(permissions).every(Boolean);

  return (
    <div className="w-full h-full overflow-y-auto bg-[#070709]/80 backdrop-blur-md text-slate-100 flex flex-col items-center justify-start sm:justify-center p-6 py-10 scrollbar-thin">
      <div className="w-full max-w-md my-auto flex flex-col items-center">
        {/* Interactive 3D Vehicle Preview Header */}
        <div className="w-full h-44 rounded-3xl bg-black/50 border border-white/10 shadow-2xl relative overflow-hidden mb-6 flex flex-col items-center justify-center">
          <MiniVehicle3D vehicleType="sedan" colorHex={0x6366f1} height="100%" autoRotate={true} />
          
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-[10px] font-mono text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>3D Precision Mobility</span>
          </div>

          <div className="absolute bottom-2.5 right-3 text-[10px] font-mono text-slate-400/80 bg-black/40 px-2 py-0.5 rounded">
            Drag to Rotate 3D
          </div>
        </div>

        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-[0_0_20px_rgba(79,70,229,0.5)] border border-indigo-400/40">
              AR
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight italic text-slate-100">AR-RIDES</h1>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed max-w-sm mx-auto">
            Welcome to Nepal's 3D mobility network. Please enable standard device permissions to begin.
          </p>
        </div>

        <div className="space-y-3 w-full">
          <PermissionItem
            icon={<MapPin className="w-5 h-5" />}
            title="Location"
            description="Real-time 3D pickup and GPS route telemetry in Kathmandu Valley."
            granted={permissions.location}
            onClick={() => handleGrant('location')}
          />
          <PermissionItem
            icon={<Smartphone className="w-5 h-5" />}
            title="Phone State"
            description="To securely verify your rider account and emergency contact status."
            granted={permissions.phone}
            onClick={() => handleGrant('phone')}
          />
          <PermissionItem
            icon={<Mic className="w-5 h-5" />}
            title="Microphone"
            description="Hands-free voice search for landmarks, stupas, and cafes."
            granted={permissions.microphone}
            onClick={() => handleGrant('microphone')}
          />
          <PermissionItem
            icon={<HardDrive className="w-5 h-5" />}
            title="Storage"
            description="Local vector tile caching for smooth 3D map navigation."
            granted={permissions.storage}
            onClick={() => handleGrant('storage')}
          />
        </div>

        <div className="mt-7 space-y-3 w-full">
          <button
            type="button"
            onClick={allGranted ? onComplete : handleGrantAll}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl tracking-wider text-xs uppercase shadow-[0_0_30px_rgba(79,70,229,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{allGranted ? 'ENTER 3D APPLICATION' : 'ALLOW ALL PERMISSIONS'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {!allGranted && (
            <button
              type="button"
              onClick={onComplete}
              className="w-full text-slate-400 hover:text-white text-xs font-semibold py-2 transition-colors cursor-pointer"
            >
              Skip and continue to app
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PermissionItem({
  icon,
  title,
  description,
  granted,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  granted: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center bg-[#0D0E17]/90 backdrop-blur-xl p-3.5 rounded-2xl border border-white/10 hover:border-indigo-500/40 shadow-xl transition-all">
      <div
        className={`p-2.5 rounded-xl border shrink-0 transition-all ${
          granted
            ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.4)]'
            : 'bg-white/5 border-white/10 text-slate-400'
        }`}
      >
        {icon}
      </div>
      <div className="ml-3 flex-1 min-w-0">
        <h3 className="font-bold text-xs text-slate-200">{title}</h3>
        <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{description}</p>
      </div>
      <button
        type="button"
        onClick={onClick}
        disabled={granted}
        className={`ml-3 px-3 py-1.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-wider shrink-0 cursor-pointer ${
          granted
            ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/30'
            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
        }`}
      >
        {granted ? <CheckCircle2 className="w-3.5 h-3.5" /> : 'Allow'}
      </button>
    </div>
  );
}
