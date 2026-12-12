import React, { useRef, useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Shield,
  Zap,
  Gauge
} from 'lucide-react';

interface VehicleVideoShowcaseProps {
  onBookNow?: () => void;
  compactHero?: boolean;
}

export function VehicleVideoShowcase({ compactHero = false }: VehicleVideoShowcaseProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Autoplay attempt
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Autoplay with sound restricted, mute and retry
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => setIsPlaying(false));
        });
    }

    const handleEnded = () => {
      video.currentTime = 0;
      video.play().catch(() => {});
    };

    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  // 3D smooth interactive tilt & scroll depth effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4;
    const rotateY = ((x - centerX) / centerX) * 4;
    setTilt({ rotateX, rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const containerHeightClass = compactHero
    ? 'relative w-full h-[400px] sm:h-[490px] lg:h-[580px]'
    : 'relative w-full h-[460px] sm:h-[550px] lg:h-[640px]';

  return (
    <div
      style={{ perspective: '1200px' }}
      className="w-full relative transition-transform duration-300"
    >
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={togglePlay}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(0)`,
          transition: 'transform 0.15s ease-out'
        }}
        className={`${containerHeightClass} rounded-3xl bg-[#07080d] border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden select-none font-sans group relative cursor-pointer`}
      >
        {/* Background Ambient Lighting Glow */}
        <div className="absolute -inset-4 bg-gradient-to-r from-cyan-600/10 via-indigo-600/15 to-purple-600/10 blur-3xl pointer-events-none opacity-60" />

        {/* HTML5 Video Element - Clean cinematic unobstructed playback */}
        <video
          ref={videoRef}
          playsInline
          muted={isMuted}
          autoPlay
          loop
          poster="/videos/hero-poster.jpg"
          className="w-full h-full object-cover"
        >
          <source src="/videos/hero-showcase.mp4" type="video/mp4" />
          <source src="https://v1.pinimg.com/videos/mc/720p/97/69/77/97697786a3b0d556174b6f3d24a3e130.mp4" type="video/mp4" />
          Your browser does not support HTML5 video playback.
        </video>

        {/* Sleek bottom glass telemetry badge */}
        <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-8 z-20 pointer-events-none max-w-sm sm:max-w-md text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] sm:text-xs font-mono text-cyan-300 uppercase tracking-widest mb-2 shadow-lg">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Yamaha Hyper Naked Series · Nepal Fleet</span>
          </div>

          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white uppercase tracking-tight drop-shadow-md">
            2021 MT-07
            <span className="block text-xs sm:text-sm font-medium text-slate-300 tracking-normal capitalize mt-0.5 font-sans">
              Crossplane CP2 689cc · Pure Himalayan Street Agility
            </span>
          </h3>

          {/* Dynamic Telemetry Badges */}
          <div className="mt-3 flex items-center gap-2.5 sm:gap-3 font-mono text-[10px] sm:text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-slate-300">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>74 HP @ 9,000 RPM</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-slate-300">
              <Gauge className="w-3 h-3 text-cyan-400" />
              <span>0-100: 3.8s</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-slate-300">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>Dual Wave Disc ABS</span>
            </div>
          </div>
        </div>

        {/* Subtle Minimal Audio Toggle on bottom right */}
        <button
          type="button"
          onClick={toggleMute}
          className="absolute bottom-4 sm:bottom-6 right-4 sm:right-8 z-20 p-2.5 sm:px-3 sm:py-1.5 rounded-xl bg-black/65 hover:bg-black/85 border border-white/15 text-slate-300 hover:text-white backdrop-blur-md transition-all cursor-pointer flex items-center gap-2 shadow-xl hover:border-white/30"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
          <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
            {isMuted ? 'Sound' : 'Sound ON'}
          </span>
        </button>
      </div>
    </div>
  );
}
