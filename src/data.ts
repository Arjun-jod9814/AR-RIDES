import { Location, RideOption, Driver } from './types';

export const POPULAR_LOCATIONS: Location[] = [
  {
    id: '1',
    name: "Tribhuvan International Airport (TIA)",
    address: 'Ring Road, Kathmandu',
    coordinates: [27.6974, 85.3592],
  },
  {
    id: '2',
    name: 'Thamel Tourism Core',
    address: 'Thamel Marg, Kathmandu 44600',
    coordinates: [27.7153, 85.3123],
  },
  {
    id: '3',
    name: 'Patan Durbar Square',
    address: 'Mangalbazar, Lalitpur 44700',
    coordinates: [27.6728, 85.3253],
  },
  {
    id: '4',
    name: 'Boudhanath Stupa Gate',
    address: 'Boudha, Kathmandu 44600',
    coordinates: [27.7215, 85.3620],
  },
  {
    id: '5',
    name: 'Garden of Dreams',
    address: 'Tridevi Sadak, Kathmandu 44600',
    coordinates: [27.7142, 85.3155],
  },
  {
    id: '6',
    name: 'Swayambhunath Stupa (Monkey Temple)',
    address: 'Swayambhu, Kathmandu 44600',
    coordinates: [27.7149, 85.2904],
  },
];

export const RIDE_OPTIONS: RideOption[] = [
  {
    id: 'hypercar',
    name: 'AR Apex Hypercar',
    description: 'Bespoke hybrid hypercar VIP chauffeur experience',
    price: 1250,
    eta: 2,
    capacity: 2,
    icon: 'CarFront',
  },
  {
    id: 'moto',
    name: 'Cyber Moto',
    description: 'Fastest through Kathmandu valley traffic',
    price: 120,
    eta: 3,
    capacity: 1,
    icon: 'Bike',
  },
  {
    id: 'economy',
    name: 'Executive Sedan',
    description: 'Comfortable whisper-quiet electric ride',
    price: 320,
    eta: 5,
    capacity: 4,
    icon: 'CarFront',
  },
  {
    id: 'comfort',
    name: 'Luxury Plus SUV',
    description: 'Premium AWD comfort with ample luggage space',
    price: 650,
    eta: 7,
    capacity: 6,
    icon: 'CarFront',
  },
  {
    id: 'delivery',
    name: 'Rapid Courier',
    description: 'Point-to-point secure package delivery',
    price: 180,
    eta: 4,
    capacity: 0,
    icon: 'Package',
  },
];

export const MOCK_DRIVER: Driver = {
  id: 'd1',
  name: 'Rajesh Hamal',
  rating: 4.95,
  vehicleModel: 'AR Cyber Sedan Prime',
  vehicleColor: 'Obsidian Black',
  licensePlate: 'BA 2 CHA 1234',
  photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  phone: '+977-9801234567',
};
