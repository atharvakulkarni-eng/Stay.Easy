export type UserRole = 'student' | 'owner' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  college?: string;
  avatarUrl?: string;
  savedPropertyIds: string[];
  createdAt: string;
}

export type PropertyCategory = 'mess' | 'pg' | 'hostel' | 'flat';
export type GenderPreference = 'boys' | 'girls' | 'coed' | 'any';
export type PropertyStatus = 'approved' | 'pending' | 'rejected';

export interface CollegeDistance {
  name: string;
  distanceKm: number;
}

export interface RoomOption {
  type: string;
  price: number;
  availableSeats: number;
  totalSeats?: number;
}

export interface MessDetails {
  mealTypes: string[];
  timings: string;
  isPureVeg: boolean;
  weeklyMenuSummary: string;
  monthlyPlanPrice: number;
}

export interface Property {
  id: string;
  title: string;
  category: PropertyCategory;
  description: string;
  price: number;
  deposit: number;
  currency: string;
  genderPreference: GenderPreference;
  address: string;
  locality: string;
  pincode: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  nearestColleges: CollegeDistance[];
  images: string[];
  amenities: string[];
  roomTypes: RoomOption[];
  messDetails?: MessDetails;
  rules: string[];
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  ownerWhatsApp?: string;
  operatedBy?: string;
  rentFrequency?: 'month' | 'year';
  sharingCapacity?: number;
  foodIncluded?: boolean;
  attachedBathroom?: boolean;
  googleMapsUrl?: string;
  status: PropertyStatus;
  rejectionReason?: string;
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  featured: boolean;
  createdAt: string;
}

export interface ReviewRatings {
  cleanliness: number;
  foodQuality: number;
  safety: number;
  location: number;
  facilities: number;
  valueForMoney: number;
  overall: number;
}

export interface Review {
  id: string;
  propertyId: string;
  propertyTitle: string;
  userId: string;
  userName: string;
  userCollege?: string;
  ratings: ReviewRatings;
  comment: string;
  pros?: string;
  cons?: string;
  photos?: string[];
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  ownerId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  message: string;
  moveInDate: string;
  sharingPreference: string;
  status: 'pending' | 'contacted' | 'resolved';
  createdAt: string;
}

export interface PlatformStats {
  totalStudents: number;
  totalOwners: number;
  totalProperties: number;
  approvedProperties: number;
  pendingProperties: number;
  totalReviews: number;
  pendingReviews: number;
  totalInquiries: number;
}

export interface PropertyFilterParams {
  category?: PropertyCategory | 'all';
  locality?: string;
  college?: string;
  minPrice?: number;
  maxPrice?: number;
  genderPreference?: GenderPreference | 'any';
  amenities?: string[];
  minRating?: number;
  isVerified?: boolean;
  search?: string;
  foodIncluded?: 'all' | 'included' | 'not_included';
  attachedBathroom?: boolean;
  rentFrequency?: 'all' | 'month' | 'year';
  maxDistanceKm?: number;
  sortBy?: 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';
}
