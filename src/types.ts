export type UserRole = 'customer' | 'mechanic' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phoneNumber?: string;
  photoURL?: string;
  createdAt: string;
  mechanicDetails?: {
    specialization: 'car' | 'bike' | 'both';
    isAvailable: boolean;
    rating: number;
    totalReviews: number;
    location?: {
      lat: number;
      lng: number;
    };
  };
}

export type BookingStatus = 'pending' | 'accepted' | 'in-progress' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  customerId: string;
  mechanicId?: string;
  vehicleType: 'car' | 'bike';
  serviceType: string;
  location: {
    address: string;
    lat: number;
    lng: number;
  };
  scheduledAt: string;
  status: BookingStatus;
  totalAmount?: number;
  paymentStatus: 'pending' | 'paid';
  paymentMethod: 'online' | 'cash';
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  mechanicId: string;
  rating: number;
  comment: string;
  createdAt: string;
}
