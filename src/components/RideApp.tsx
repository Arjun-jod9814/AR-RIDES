import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PermissionsScreen } from './PermissionsScreen';
import { HomeScreen } from './HomeScreen';
import { RideSelectionScreen } from './RideSelectionScreen';
import { ActiveRideScreen } from './ActiveRideScreen';
import { TripHistoryScreen } from './TripHistoryScreen';
import { ViewState, Location, RideOption, ActiveRide } from '../types';
import { MOCK_DRIVER } from '../data';

interface RideAppProps {
  onBackToLanding?: () => void;
  initialPickup?: Location | null;
  initialDropoff?: Location | null;
}

export function RideApp({ onBackToLanding, initialPickup, initialDropoff }: RideAppProps) {
  const [view, setView] = useState<ViewState>(
    initialPickup && initialDropoff ? 'RIDE_SELECTION' : 'HOME'
  );
  const [pickup, setPickup] = useState<Location | null>(initialPickup || null);
  const [dropoff, setDropoff] = useState<Location | null>(initialDropoff || null);
  const [stops, setStops] = useState<Location[]>([]);
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);

  const handlePermissionsComplete = () => {
    setView('HOME');
  };

  const handleRouteSelected = (selectedPickup: Location, selectedDropoff: Location, selectedStops: Location[] = []) => {
    setPickup(selectedPickup);
    setDropoff(selectedDropoff);
    setStops(selectedStops);
    setView('RIDE_SELECTION');
  };

  const handleRideBooked = (option: RideOption) => {
    if (!pickup || !dropoff) return;
    
    setActiveRide({
      driver: MOCK_DRIVER,
      status: 'ARRIVING',
      pickup,
      dropoff,
      stops,
      eta: option.eta,
      price: option.price,
      rideOptionId: option.id,
    });
    setView('ACTIVE_RIDE');
  };

  const handleRideCompleted = () => {
    setActiveRide(null);
    setPickup(null);
    setDropoff(null);
    setView('HOME');
  };

  return (
    <div className="relative w-full h-full bg-transparent text-slate-100 overflow-hidden font-sans">
      <div className="relative z-10 w-full h-full">
        <AnimatePresence mode="wait">
          {view === 'PERMISSIONS' && (
            <motion.div
              key="permissions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
            >
              <PermissionsScreen onComplete={handlePermissionsComplete} />
            </motion.div>
          )}

          {(view === 'HOME' || view === 'TRIP_HISTORY') && (
            <div key="home-container" className="absolute inset-0">
              <HomeScreen 
                onRouteSelected={handleRouteSelected} 
                onOpenHistory={() => setView('TRIP_HISTORY')}
                onBackToLanding={onBackToLanding}
              />
              
              {/* Trip History rendered ASIDE the view component */}
              <AnimatePresence>
                {view === 'TRIP_HISTORY' && (
                  <motion.div
                    key="trip-history-aside"
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                    className="absolute inset-0 z-[3000] flex pointer-events-none"
                  >
                    {/* Aside Drawer */}
                    <div className="w-full sm:w-[480px] lg:w-[500px] h-full pointer-events-auto bg-[#0A0A0A] shadow-2xl border-r border-white/10 flex flex-col">
                      <TripHistoryScreen 
                        onBack={() => setView('HOME')}
                      />
                    </div>
                    {/* Backdrop dismiss area showing the map aside */}
                    <div 
                      onClick={() => setView('HOME')}
                      className="hidden sm:block flex-1 h-full bg-black/50 backdrop-blur-[2px] pointer-events-auto cursor-pointer"
                      title="Click to return to map"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {view === 'RIDE_SELECTION' && pickup && dropoff && (
            <motion.div
              key="ride-selection"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="absolute inset-0"
            >
              <RideSelectionScreen 
                pickup={pickup} 
                dropoff={dropoff}
                stops={stops}
                onBack={() => setView('HOME')}
                onBook={handleRideBooked}
              />
            </motion.div>
          )}

          {view === 'ACTIVE_RIDE' && activeRide && (
            <motion.div
              key="active-ride"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
            >
              <ActiveRideScreen 
                ride={activeRide} 
                onComplete={handleRideCompleted}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
