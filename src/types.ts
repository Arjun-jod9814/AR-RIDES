export type ViewState = 'PERMISSIONS' | 'HOME' | 'SEARCH' | 'RIDE_SELECTION' | 'ACTIVE_RIDE' | 'TRIP_HISTORY';

export interface Location {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number]; // [lat, lng]
}

export interface PastRide {
  id: string;
  date: string;
  pickupName: string;
  dropoffName: string;
  price: number;
  status: 'COMPLETED' | 'CANCELLED';
  driverName: string;
}

export interface RideOption {
  id: string;
  name: string;
  description: string;
  price: number; // in NPR
  eta: number; // in minutes
  capacity: number;
  icon: string;
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  vehicleModel: string;
  vehicleColor: string;
  licensePlate: string;
  photoUrl: string;
  phone: string;
}

export interface ActiveRide {
  driver: Driver;
  status: 'ARRIVING' | 'IN_PROGRESS' | 'COMPLETED';
  pickup: Location;
  dropoff: Location;
  stops?: Location[];
  eta: number;
  price: number;
  rideOptionId?: string;
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

export interface AIPlaceResult {
  id: string;
  name: string;
  category?: string;
  address: string;
  coordinates: [number, number];
  rating?: number;
  reviewCount?: number;
  reviewHighlights?: string[];
  description?: string;
  googleMapsQuery?: string;
  sources?: GroundingSource[];
}
