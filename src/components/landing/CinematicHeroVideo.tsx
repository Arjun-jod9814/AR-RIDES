import React, { useRef, useState, useEffect } from 'react';
import { 
  ArrowRight, 
  ChevronDown, 
  Sparkles, 
  Compass, 
  Volume2, 
  VolumeX 
} from 'lucide-react';

interface CinematicHeroVideoProps {
  onRequestRide: () => void;
  onExploreFleet: () => void;
  scrollProgress?: number; // 0 to 1
  scrollY?: number;
}

export function CinematicHeroVideo({
  onRequestRide,
  onExploreFleet,
  scrollProgress = 0,
  scrollY = 0,
}: CinematicHeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Autoplay and video setup
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;

    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Autoplay policy prevented playback, ensure muted and retry
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => setIsPlaying(false));
        });
    }

    const handleLoadedData = () => setVideoLoaded(true);
    const handleError = () => setVideoError(true);

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('error', handleError);
    };
  }, [reducedMotion]);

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

  // Parallax transform calculations based on container scrollY
  const heroTextOpacity = Math.max(1 - scrollY / 380, 0);
  const heroTextTranslateY = -Math.min(scrollY * 0.45, 120);

  return (
    <div className="relative w-full min-h-[92vh] sm:min-h-[96vh] flex flex-col items-center justify-between overflow-hidden select-none bg-[#070709]">
      
      {/* Cinematic Video Background Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {!reducedMotion && !videoError ? (
          <video
            ref={videoRef}
            playsInline
            muted={isMuted}
            autoPlay
            loop
            poster="/videos/hero-animation-poster.jpg"
            onClick={togglePlay}
            className="w-full h-full object-cover object-center scale-[1.03] transition-opacity duration-700 cursor-pointer"
            style={{ opacity: videoLoaded ? 1 : 0.7 }}
          >
            <source src="/videos/hero-animation.mp4" type="video/mp4" />
            <source src="https://v1.pinimg.com/videos/mc/720p/3e/fe/92/3efe922b3840c6eb9d932068241fd0a7.mp4" type="video/mp4" />
            Your browser does not support HTML5 video playback.
          </video>
        ) : (
          <img
            src="/videos/hero-animation-poster.jpg"
            alt="AR-RIDES Futuristic Mechanical Hero"
            className="w-full h-full object-cover object-center"
          />
        )}
      </div>

      {/* Cinematic Vignette & Readability Gradient Overlays */}
      {/* Top Header Fade to blend with fixed navigation */}
      <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#070709] via-[#070709]/80 to-transparent pointer-events-none z-10" />

      {/* Center Dark Film Tint for Optimal Editorial Contrast */}
      <div className="absolute inset-0 bg-[#05060A]/60 backdrop-brightness-[0.8] pointer-events-none z-10" />
      <div className="absolute inset-0 bg-radial-[circle_at_center] from-transparent via-[#070709]/45 to-[#070709]/85 pointer-events-none z-10" />

      {/* Bottom Fade to blend seamlessly with next section */}
      <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-[#070709] via-[#070709]/90 to-transparent pointer-events-none z-10" />

      {/* Foreground Hero Editorial Content */}
      <div 
        style={{
          opacity: heroTextOpacity,
          transform: `translateY(${heroTextTranslateY}px)`,
          transition: 'opacity 0.1s ease-out',
        }}
        className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 text-center flex flex-col items-center pointer-events-auto"
      >
        {/* Editorial Region Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0D0F1A]/90 backdrop-blur-md border border-cyan-500/30 text-cyan-300 text-xs font-semibold shadow-[0_0_25px_rgba(6,182,212,0.25)] mb-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <span className="font-mono text-cyan-400 uppercase tracking-widest text-[11px] font-bold">
            AR-RIDES
          </span>
          <span className="text-white/20">|</span>
          <span className="text-[11px] font-medium tracking-wide text-slate-200">
            Kathmandu Valley Next-Gen Fleet
          </span>
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
        </div>

        {/* Primary Hero Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-white leading-[1.04] mb-5 drop-shadow-[0_10px_35px_rgba(0,0,0,0.85)]">
          Move Beyond{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-indigo-300 to-sky-400">
            Ordinary.
          </span>
        </h1>

        {/* Supporting Copy */}
        <p className="text-sm sm:text-lg md:text-xl text-slate-200 max-w-2xl mx-auto font-normal leading-relaxed mb-8 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
          A smarter way to move across Kathmandu Valley. Precision electric executive sedans, 
          ultra-agile street motos, and VIP concierge airport transfers at guaranteed rates.
        </p>

        {/* Primary & Secondary Call-to-Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 mb-10 w-full sm:w-auto">
          {/* Primary: "Book Your Ride" */}
          <button
            type="button"
            onClick={onRequestRide}
            className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_35px_rgba(79,70,229,0.5)] border border-indigo-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer group"
          >
            <span>Book Your Ride</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </button>

          {/* Secondary: "Explore the Fleet" */}
          <button
            type="button"
            onClick={onExploreFleet}
            className="w-full sm:w-auto py-3.5 px-7 rounded-2xl bg-[#0e101b]/80 hover:bg-white/10 text-slate-200 hover:text-white border border-white/15 hover:border-white/30 text-xs sm:text-sm font-bold uppercase tracking-wider backdrop-blur-md transition-all cursor-pointer flex items-center justify-center gap-2 group"
          >
            <span>Explore the Fleet</span>
            <Compass className="w-4 h-4 text-cyan-400 group-hover:rotate-45 transition-transform" />
          </button>
        </div>

        {/* Quick Valley Micro-Telemetry Pill Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-lg w-full bg-black/70 backdrop-blur-xl border border-white/10 rounded-2xl p-2.5 sm:p-3 text-center shadow-2xl">
          <div className="px-2 py-1 border-r border-white/10">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Avg ETA</p>
            <p className="text-xs sm:text-sm font-black text-white font-mono mt-0.5">3.2 mins</p>
          </div>
          <div className="px-2 py-1 border-r border-white/10">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Pricing</p>
            <p className="text-xs sm:text-sm font-black text-emerald-400 font-mono mt-0.5">Zero Surge</p>
          </div>
          <div className="px-2 py-1">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Security</p>
            <p className="text-xs sm:text-sm font-black text-cyan-300 font-mono mt-0.5">256-Bit GPS</p>
          </div>
        </div>
      </div>

      {/* Subtle Video Controls (Bottom-Right Discreet Audio Toggle) */}
      <div className="absolute bottom-6 right-4 sm:right-8 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-black/60 hover:bg-black/80 border border-white/15 text-slate-300 hover:text-white backdrop-blur-md transition-all cursor-pointer flex items-center gap-2 shadow-lg"
          title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          )}
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold hidden sm:inline">
            {isMuted ? 'Sound' : 'Sound ON'}
          </span>
        </button>
      </div>

      {/* Subtle Scroll Indicator at Bottom Center */}
      <div 
        onClick={onExploreFleet}
        className="relative z-20 pb-6 flex flex-col items-center gap-1.5 cursor-pointer text-slate-400 hover:text-cyan-300 transition-colors group"
      >
        <span className="text-[10px] font-mono uppercase tracking-widest font-semibold text-slate-400 group-hover:text-cyan-300 transition-colors">
          Scroll to explore journey
        </span>
        <ChevronDown className="w-4 h-4 text-cyan-400 animate-bounce" />
      </div>
    </div>
  );
}
