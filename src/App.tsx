import React, { useState, useEffect } from 'react';
import { RideApp } from './components/RideApp';
import { DriverAuthScreen } from './components/DriverAuthScreen';
import { DriverDashboardScreen } from './components/DriverDashboardScreen';
import { Landing3DExperience } from './components/landing/Landing3DExperience';
import { CyberGridCanvas } from './components/landing/CyberGridCanvas';
import { Location } from './types';
import { testFirestoreConnection } from './firebase';

export default function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'webapp' | 'driver_login' | 'driver_dashboard'>('landing');
  const [currentDriver, setCurrentDriver] = useState<any>(null);
  const [selectedRoute, setSelectedRoute] = useState<{ pickup: Location; dropoff: Location } | null>(null);

  // Validate Firestore connection on app mount
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  return (
    <div className="relative w-full h-[100dvh] min-h-screen bg-[#070709] text-slate-100 overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Universal 3D Cyber-Grid & Kinetic Particle Canvas */}
      <CyberGridCanvas interactive={true} />

      {/* Atmospheric Ambient Lighting Vignette */}
      <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-indigo-600/15 via-blue-600/5 to-transparent blur-[140px]" />
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#070709] to-transparent" />
      </div>

      {/* Active Layout Interface Layer */}
      <div className="relative z-10 w-full h-full overflow-hidden">
        {viewMode === 'webapp' && (
          <RideApp 
            onBackToLanding={() => {
              setSelectedRoute(null);
              setViewMode('landing');
            }}
            initialPickup={selectedRoute?.pickup}
            initialDropoff={selectedRoute?.dropoff}
          />
        )}

        {viewMode === 'driver_login' && (
          <DriverAuthScreen 
            onBack={() => setViewMode('landing')} 
            onAuthSuccess={(driver) => {
              setCurrentDriver(driver);
              setViewMode('driver_dashboard');
            }}
          />
        )}

        {viewMode === 'driver_dashboard' && (
          <DriverDashboardScreen 
            driver={currentDriver} 
            onLogout={() => {
              setCurrentDriver(null);
              setViewMode('landing');
            }} 
          />
        )}

        {viewMode === 'landing' && (
          <div id="landing-scroll-container" className="w-full h-full overflow-y-auto">
            <Landing3DExperience
              onRequestRide={() => {
                setSelectedRoute(null);
                setViewMode('webapp');
              }}
              onDriveWithUs={() => setViewMode('driver_login')}
              onSelectRoute={(pickup, dropoff) => {
                setSelectedRoute({ pickup, dropoff });
                setViewMode('webapp');
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
