import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Phone, MessageSquare, Shield, Star, Check, Banknote, CarFront, Flag } from 'lucide-react';
import { ActiveRide } from '../types';
import { MapPlaceholder } from './MapPlaceholder';
import { MiniVehicle3D } from './MiniVehicle3D';
import { Marker, Source, Layer } from 'react-map-gl/maplibre';
import { auth, saveRideToFirestore } from '../firebase';

interface ActiveRideScreenProps {
  ride: ActiveRide;
  onComplete: () => void;
}

export function ActiveRideScreen({ ride, onComplete }: ActiveRideScreenProps) {
  const [status, setStatus] = useState(ride.status);
  const [eta, setEta] = useState(ride.eta);
  const [rating, setRating] = useState(5);
  const [hasSavedToFirestore, setHasSavedToFirestore] = useState(false);
  const [driverPos, setDriverPos] = useState<[number, number]>([
    (ride.pickup.coordinates?.[0] || 27.71) - 0.008,
    (ride.pickup.coordinates?.[1] || 85.31) - 0.008
  ]);

  useEffect(() => {
    if (!ride.pickup.coordinates || !ride.dropoff.coordinates) return;
    
    let startTime = Date.now();
    let duration = status === 'ARRIVING' ? 4500 : 6000;
    
    let startCoord = status === 'ARRIVING' 
      ? [ride.pickup.coordinates[0] - 0.008, ride.pickup.coordinates[1] - 0.008] 
      : ride.pickup.coordinates;
      
    let endCoord = status === 'ARRIVING'
      ? ride.pickup.coordinates
      : ride.dropoff.coordinates;

    let animationFrameId: number;
    const animate = () => {
      if (status === 'COMPLETED') return;
      
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      
      setDriverPos([
        startCoord[0] + (endCoord[0] - startCoord[0]) * progress,
        startCoord[1] + (endCoord[1] - startCoord[1]) * progress,
      ]);
      
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        if (status === 'ARRIVING') {
          setStatus('IN_PROGRESS');
        } else if (status === 'IN_PROGRESS') {
          setStatus('COMPLETED');
        }
      }
    };
    
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [status, ride.pickup.coordinates, ride.dropoff.coordinates]);

  // Save ride to Firestore when completed
  useEffect(() => {
    if (status === 'COMPLETED' && !hasSavedToFirestore) {
      setHasSavedToFirestore(true);
      const user = auth.currentUser;
      const rideRecord = {
        id: `ride_${Date.now()}`,
        userId: user?.uid || 'guest_rider',
        pickupName: ride.pickup.name,
        pickupAddress: ride.pickup.address,
        dropoffName: ride.dropoff.name,
        dropoffAddress: ride.dropoff.address,
        fareNpr: ride.price,
        rideTier: ride.rideOptionId || 'economy',
        status: 'COMPLETED',
        driverName: ride.driver.name,
        rating: rating,
      };

      saveRideToFirestore(rideRecord).catch((err) => {
        console.warn('Could not persist ride to Firestore:', err);
      });

      // Also persist to localStorage for offline fallback
      try {
        const localHistory = JSON.parse(localStorage.getItem('ar_rides_trips') || '[]');
        localHistory.unshift({
          id: rideRecord.id,
          date: 'Just now',
          pickupName: ride.pickup.name,
          dropoffName: ride.dropoff.name,
          price: ride.price,
          status: 'COMPLETED',
          driverName: ride.driver.name,
        });
        localStorage.setItem('ar_rides_trips', JSON.stringify(localHistory.slice(0, 20)));
      } catch (e) {
        // Ignore local storage error
      }
    }
  }, [status, hasSavedToFirestore, rating, ride]);

  if (status === 'COMPLETED') {
    return (
      <div className="w-full h-full bg-[#070709] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-indigo-600/20 border border-indigo-500/50 text-indigo-400 rounded-3xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(79,70,229,0.3)]">
          <Check className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black mb-2 tracking-tight text-white">You have arrived!</h2>
        <p className="text-slate-400 mb-8 text-sm">Hope you enjoyed your luxury ride with AR-RIDES.</p>
        
        <div className="mb-6 w-full max-w-sm bg-[#0D0E14] border border-white/10 p-6 rounded-3xl shadow-2xl">
          <p className="text-xs text-slate-400 font-medium mb-4 tracking-widest uppercase">Rate your driver</p>
          <div className="flex justify-center space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="transition-transform hover:scale-110 active:scale-95 focus:outline-none cursor-pointer"
              >
                <Star
                  className={`w-9 h-9 ${
                    rating >= star
                      ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                      : 'fill-transparent text-slate-600'
                  } transition-colors`}
                />
              </button>
            ))}
          </div>
        </div>
        
        <div className="bg-[#0D0E14] border border-white/10 w-full max-w-sm p-6 rounded-3xl mb-8 shadow-2xl">
          <p className="text-xs text-slate-400 font-medium mb-1 tracking-widest uppercase">Total Fare Paid</p>
          <p className="text-4xl font-black text-white font-mono">NPR {ride.price}</p>
        </div>

        <button 
          type="button"
          onClick={onComplete}
          className="w-full max-w-sm bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl tracking-wide shadow-[0_0_30px_rgba(79,70,229,0.4)] transition-all cursor-pointer"
        >
          DONE
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col bg-transparent lg:flex-row">
      <div className="flex-1 relative lg:absolute lg:inset-0">
        <MapPlaceholder
          center={driverPos ? { lat: driverPos[0], lng: driverPos[1] } : undefined}
          interactiveElements={
            <>
              {ride.pickup.coordinates && status === 'ARRIVING' && (
                <Marker longitude={ride.pickup.coordinates[1]} latitude={ride.pickup.coordinates[0]}>
                  <div className="w-5 h-5 rounded-full bg-blue-500 shadow-[0_0_15px_#3b82f6] border-2 border-white -ml-2.5 -mt-2.5 flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </Marker>
              )}
              {ride.dropoff.coordinates && (
                <Marker longitude={ride.dropoff.coordinates[1]} latitude={ride.dropoff.coordinates[0]}>
                  <div className="bg-orange-500 text-white p-1 rounded-md shadow-lg border-2 border-white -ml-3 -mt-6">
                    <Flag className="w-4 h-4" />
                  </div>
                </Marker>
              )}
              
              <Marker longitude={driverPos[1]} latitude={driverPos[0]}>
                <div className="w-12 h-12 bg-indigo-600/30 backdrop-blur-md rounded-2xl flex items-center justify-center border border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.5)] -ml-6 -mt-6">
                  <CarFront className="w-6 h-6 text-white" />
                </div>
              </Marker>
            </>
          }
        />

        {/* Top Status */}
        <div className="absolute top-0 left-0 right-0 p-6 z-[2000] lg:left-auto lg:right-8 lg:top-8 lg:p-0 pointer-events-none">
          <div className="bg-[#121216]/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-5 text-center lg:w-[400px] pointer-events-auto">
            <h2 className="text-2xl font-black tracking-tight text-white">
              {status === 'ARRIVING' ? `${eta} min ETA` : 'Heading to destination'}
            </h2>
            <p className="text-slate-400 text-sm font-medium mt-1">
              {status === 'ARRIVING' ? 'Driver is en route to pickup' : `Drop-off at ${ride.dropoff.name}`}
            </p>
          </div>
        </div>
      </div>

      {/* Driver Bottom Sheet */}
      <div className="bg-[#121216]/95 backdrop-blur-2xl rounded-t-[36px] lg:rounded-[36px] border-t border-x lg:border-b border-white/10 z-[2000] shadow-[0_-20px_50px_rgba(0,0,0,0.7)] px-6 pt-5 pb-8 lg:absolute lg:left-8 lg:bottom-8 lg:w-[400px]">
        {/* Live 3D Chauffeur Vehicle Preview */}
        <div className="w-full h-24 mb-4 rounded-2xl bg-black/50 border border-indigo-500/30 overflow-hidden relative shadow-lg">
          <MiniVehicle3D 
            vehicleType={ride.rideOptionId === 'moto' ? 'moto' : ride.rideOptionId === 'comfort' ? 'suv' : 'sedan'} 
            colorHex={0x6366f1} 
            height="100%" 
            autoRotate={true} 
            showRings={false} 
          />
          <div className="absolute top-2 left-2 bg-black/75 px-2 py-0.5 rounded text-[9px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
            3D DISPATCH TELEMETRY
          </div>
          <div className="absolute bottom-1 right-2 text-[9px] font-mono text-slate-500">
            Active GPS
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3.5">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/20 bg-slate-800">
                <img 
                  src={ride.driver.photoUrl} 
                  alt={ride.driver.name} 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-2 -right-1 bg-indigo-600 flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white border border-[#121216]">
                <Star className="w-3 h-3 mr-0.5 fill-white text-white" />
                {ride.driver.rating}
              </div>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Your Chauffeur</p>
              <h3 className="font-bold text-base text-white">{ride.driver.name}</h3>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-xl font-mono font-bold text-xs text-indigo-300 mb-1 inline-block">
              {ride.driver.licensePlate}
            </div>
            <p className="text-xs text-slate-400 font-medium">{ride.driver.vehicleColor} {ride.driver.vehicleModel}</p>
          </div>
        </div>

        <div className="flex space-x-3 mb-6">
          <button 
            type="button" 
            onClick={() => alert(`Calling driver: ${ride.driver.phone}`)}
            className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 py-3.5 rounded-xl flex items-center justify-center space-x-2 font-semibold text-xs transition-colors text-slate-200 cursor-pointer"
          >
            <Phone className="w-4 h-4 text-indigo-400" />
            <span>Call Driver</span>
          </button>
          <button 
            type="button" 
            onClick={() => alert(`Opening message dispatch with ${ride.driver.name}`)}
            className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 py-3.5 rounded-xl flex items-center justify-center space-x-2 font-semibold text-xs transition-colors text-slate-200 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <span>Message</span>
          </button>
          <button 
            type="button" 
            onClick={() => alert('Emergency 24/7 SOS dispatch alert triggered.')}
            className="w-12 h-12 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-xl flex items-center justify-center shrink-0 hover:bg-indigo-600/30 transition-colors cursor-pointer"
            title="Emergency SOS"
          >
            <Shield className="w-5 h-5" />
          </button>
        </div>

        <div className="border-t border-white/10 pt-4 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">Payment</p>
            <span className="font-semibold text-xs flex items-center text-slate-200 mt-0.5">
              <Banknote className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> Cash
            </span>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">Fare</p>
            <span className="font-bold text-lg text-white font-mono">NPR {ride.price}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
