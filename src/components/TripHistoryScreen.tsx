import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, Calendar, User, ChevronRight, Sparkles, RefreshCw } from 'lucide-react';
import { PastRide } from '../types';
import { auth, fetchUserRides } from '../firebase';

interface TripHistoryScreenProps {
  onBack: () => void;
}

const DEFAULT_MOCK_HISTORY: PastRide[] = [
  {
    id: 'tr_1001',
    date: 'Today, 2:30 PM',
    pickupName: 'Patan Durbar Square',
    dropoffName: 'Thamel Tourism Core',
    price: 320,
    status: 'COMPLETED',
    driverName: 'Ram Shrestha'
  },
  {
    id: 'tr_1002',
    date: 'Yesterday, 9:15 AM',
    pickupName: "Tribhuvan Int'l Airport (TIA)",
    dropoffName: 'Baneshwor Central',
    price: 450,
    status: 'COMPLETED',
    driverName: 'Hari Thapa'
  },
  {
    id: 'tr_1003',
    date: 'Aug 24, 6:00 PM',
    pickupName: 'Durbar Marg Boulevard',
    dropoffName: 'Boudhanath Stupa Gate',
    price: 280,
    status: 'CANCELLED',
    driverName: 'Sita Gurung'
  },
  {
    id: 'tr_1004',
    date: 'Aug 20, 11:45 AM',
    pickupName: 'Jhamsikhel Restaurant Hub',
    dropoffName: 'Pulchowk Campus',
    price: 150,
    status: 'COMPLETED',
    driverName: 'Nima Sherpa'
  }
];

export function TripHistoryScreen({ onBack }: TripHistoryScreenProps) {
  const [filter, setFilter] = useState<'ALL' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [historyList, setHistoryList] = useState<PastRide[]>(DEFAULT_MOCK_HISTORY);
  const [isLoading, setIsLoading] = useState(false);
  const [isLiveFromFirestore, setIsLiveFromFirestore] = useState(false);

  // Load from Firestore if user is authenticated
  const loadRides = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setIsLoading(true);
      try {
        const firestoreRides = await fetchUserRides(currentUser.uid);
        if (firestoreRides && firestoreRides.length > 0) {
          const mapped: PastRide[] = firestoreRides.map((r: any) => ({
            id: r.id,
            date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() + ' ' + new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
            pickupName: r.pickupName || 'Pickup Location',
            dropoffName: r.dropoffName || 'Dropoff Destination',
            price: r.fareNpr || 0,
            status: r.status || 'COMPLETED',
            driverName: r.driverName || 'Verified Driver'
          }));
          setHistoryList(mapped);
          setIsLiveFromFirestore(true);
        } else {
          // Check local storage
          loadLocalFallback();
        }
      } catch (err) {
        console.warn('Error fetching Firestore rides:', err);
        loadLocalFallback();
      } finally {
        setIsLoading(false);
      }
    } else {
      loadLocalFallback();
    }
  };

  const loadLocalFallback = () => {
    try {
      const local = JSON.parse(localStorage.getItem('ar_rides_trips') || '[]');
      if (local && local.length > 0) {
        setHistoryList([...local, ...DEFAULT_MOCK_HISTORY]);
      } else {
        setHistoryList(DEFAULT_MOCK_HISTORY);
      }
    } catch {
      setHistoryList(DEFAULT_MOCK_HISTORY);
    }
  };

  useEffect(() => {
    loadRides();
  }, []);

  const filteredHistory = historyList.filter(ride => {
    if (filter === 'ALL') return true;
    return ride.status === filter;
  });

  return (
    <div className="w-full h-full flex flex-col bg-[#0A0A0A] relative z-[3000]">
      {/* Header */}
      <div className="p-6 pt-10 flex items-center justify-between border-b border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="flex items-center space-x-4">
          <button 
            type="button"
            onClick={onBack}
            className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-black text-white">Your Trips</h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span>Past rides and trip receipts</span>
              {isLiveFromFirestore && (
                <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                  Firestore Synced
                </span>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadRides}
          disabled={isLoading}
          className="p-2.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
          title="Refresh Trips"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex px-6 pt-5 pb-2 space-x-4 border-b border-white/10">
        {(['ALL', 'COMPLETED', 'CANCELLED'] as const).map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`pb-3 px-2 text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
              filter === tab 
                ? 'border-indigo-500 text-indigo-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.charAt(0) + tab.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-6 space-y-4 scrollbar-thin">
        {filteredHistory.map((ride) => (
          <div 
            key={ride.id}
            className="bg-[#12131A] border border-white/10 p-5 rounded-3xl hover:border-indigo-500/40 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center text-slate-300 space-x-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-medium">{ride.date}</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                ride.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}>
                {ride.status}
              </span>
            </div>

            <div className="space-y-3 relative mb-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></div>
                <span className="font-medium text-xs text-slate-200 truncate">{ride.pickupName}</span>
              </div>
              <div className="absolute left-[3px] top-[14px] w-[2px] h-[16px] bg-white/10"></div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500 shrink-0"></div>
                <span className="font-medium text-xs text-slate-200 truncate">{ride.dropoffName}</span>
              </div>
            </div>

            <div className="pt-3.5 border-t border-white/10 flex justify-between items-center text-xs">
              <div className="flex items-center text-slate-400 space-x-2">
                <div className="bg-white/10 p-1 rounded-full">
                  <User className="w-3 h-3" />
                </div>
                <span className="text-xs">{ride.driverName}</span>
              </div>
              <div className="flex items-center space-x-2 font-mono">
                <span className="font-black text-white">NPR {ride.price}</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              </div>
            </div>
          </div>
        ))}

        {filteredHistory.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <Clock className="w-10 h-10 mx-auto mb-3 opacity-40 text-slate-600" />
            <p className="text-xs">No trips found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
