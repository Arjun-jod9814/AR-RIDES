import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  ChevronDown, 
  LogIn, 
  LogOut, 
  User as UserIcon,
  Menu,
  X,
  Compass,
  CarFront,
  Navigation,
  Sparkles
} from 'lucide-react';
import { auth, signInWithGoogle, logOutUser } from '../../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

interface LandingHeaderProps {
  onRequestRide: () => void;
  onDriveWithUs: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function LandingHeader({ onRequestRide, onDriveWithUs, onNavigateSection }: LandingHeaderProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Monitor Scroll Position on #landing-scroll-container
  useEffect(() => {
    const container = document.getElementById('landing-scroll-container') || window;
    const handleScroll = () => {
      const top = container instanceof HTMLElement ? container.scrollTop : window.scrollY;
      setIsScrolled(top > 25);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Handle ESC key to close menus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setShowUserDropdown(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle Click Outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGoogleLogin = async () => {
    setIsAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOutUser();
      setShowUserDropdown(false);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#070709]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.8)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        
        {/* Zone 1: Brand & Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer group shrink-0 select-none"
          onClick={() => {
            const container = document.getElementById('landing-scroll-container');
            if (container) {
              container.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        >
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl flex items-center justify-center font-black text-lg text-white shadow-[0_0_25px_rgba(79,70,229,0.5)] border border-indigo-400/40 group-hover:scale-105 transition-transform">
            AR
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-xl tracking-tight text-white italic">
                AR-RIDES
              </span>
              <span className="text-[10px] font-mono uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-bold">
                NEPAL
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase hidden sm:block">
              Kathmandu Valley
            </p>
          </div>
        </div>

        {/* Zone 2: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <button
            type="button"
            onClick={() => handleNavClick('story-section')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            Story
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('routes-section')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            Routes
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('fleet-section')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            Fleet
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('safety-section')}
            className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap py-1"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Safety</span>
          </button>
        </nav>

        {/* Zone 3: Direct User Actions & Mobile Hamburger */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Google Auth Status / Button */}
          {user ? (
            <div className="relative" ref={userDropdownRef}>
              <button
                type="button"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-7 h-7 rounded-full object-cover border border-indigo-400/50"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-300 text-xs font-bold">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
                <span className="text-xs font-bold text-slate-200 hidden lg:inline max-w-[120px] truncate">
                  {user.displayName?.split(' ')[0] || 'Rider'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* User Dropdown */}
              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#0D0E14] border border-white/10 shadow-2xl p-2 z-50 text-left animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-2 border-b border-white/5">
                    <p className="text-xs font-bold text-white truncate">{user.displayName || 'Rider'}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full mt-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isAuthLoading}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.665-5.17 3.665-9.12z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.13C3.26 21.36 7.33 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.13z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.13c.95-2.83 3.6-4.96 6.72-4.96z" />
              </svg>
              <span>{isAuthLoading ? 'Connecting...' : 'Sign In'}</span>
            </button>
          )}

          {/* Drive With Us Button */}
          <button
            type="button"
            onClick={onDriveWithUs}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap"
          >
            Drive
          </button>

          {/* Book Your Ride / Request Ride Button */}
          <button
            type="button"
            onClick={onRequestRide}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-black uppercase tracking-wider shadow-[0_0_25px_rgba(79,70,229,0.4)] border border-indigo-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Book Ride</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="md:hidden bg-[#0A0B12]/95 backdrop-blur-2xl border-b border-white/10 px-4 py-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300 text-left"
        >
          <div className="flex flex-col space-y-2">
            <button
              type="button"
              onClick={() => handleNavClick('story-section')}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-bold text-xs uppercase tracking-wider flex items-center justify-between text-left cursor-pointer"
            >
              <span>The Journey Story</span>
              <Compass className="w-4 h-4 text-cyan-400" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('routes-section')}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-bold text-xs uppercase tracking-wider flex items-center justify-between text-left cursor-pointer"
            >
              <span>Signature Valley Corridors</span>
              <Navigation className="w-4 h-4 text-indigo-400" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('fleet-section')}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-bold text-xs uppercase tracking-wider flex items-center justify-between text-left cursor-pointer"
            >
              <span>Curated Fleet</span>
              <CarFront className="w-4 h-4 text-sky-400" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('safety-section')}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-bold text-xs uppercase tracking-wider flex items-center justify-between text-left cursor-pointer"
            >
              <span>Safety & Airport Fast-Track</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </button>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onDriveWithUs();
              }}
              className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-black text-xs uppercase tracking-wider text-center cursor-pointer"
            >
              Drive With AR-RIDES
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onRequestRide();
              }}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-black text-xs uppercase tracking-wider shadow-lg text-center cursor-pointer"
            >
              Request a Ride Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
