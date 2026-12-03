import {
  User,
  Property,
  Review,
  Inquiry,
  PlatformStats,
  PropertyFilterParams,
} from '../types/index.ts';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('stayeasy_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const api = {
  // Auth
  async register(body: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    role: 'student' | 'owner';
    college?: string;
  }): Promise<{ message: string; token: string; user: User }> {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async login(body: {
    email: string;
    password: string;
  }): Promise<{ message: string; token: string; user: User }> {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async getMe(): Promise<{ user: User }> {
    return request('/auth/me');
  },

  async updateProfile(body: {
    name?: string;
    mobile?: string;
    college?: string;
  }): Promise<{ message: string; user: User }> {
    return request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  async toggleSaveProperty(propertyId: string): Promise<{
    isSaved: boolean;
    savedPropertyIds: string[];
    message: string;
  }> {
    return request('/auth/toggle-save', {
      method: 'POST',
      body: JSON.stringify({ propertyId }),
    });
  },

  // Properties
  async getProperties(params?: PropertyFilterParams): Promise<{ count: number; properties: Property[] }> {
    const query = new URLSearchParams();
    if (params) {
      if (params.category && params.category !== 'all') query.set('category', params.category);
      if (params.locality && params.locality !== 'all') query.set('locality', params.locality);
      if (params.college && params.college !== 'all') query.set('college', params.college);
      if (params.minPrice) query.set('minPrice', params.minPrice.toString());
      if (params.maxPrice) query.set('maxPrice', params.maxPrice.toString());
      if (params.genderPreference && params.genderPreference !== 'any') {
        query.set('genderPreference', params.genderPreference);
      }
      if (params.amenities && params.amenities.length > 0) {
        query.set('amenities', params.amenities.join(','));
      }
      if (params.minRating) query.set('minRating', params.minRating.toString());
      if (params.search) query.set('search', params.search);
      if (params.foodIncluded && params.foodIncluded !== 'all') query.set('foodIncluded', params.foodIncluded);
      if (params.attachedBathroom !== undefined) query.set('attachedBathroom', params.attachedBathroom.toString());
      if (params.rentFrequency && params.rentFrequency !== 'all') query.set('rentFrequency', params.rentFrequency);
      if (params.maxDistanceKm) query.set('maxDistanceKm', params.maxDistanceKm.toString());
      if (params.sortBy) query.set('sortBy', params.sortBy);
    }
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return request(`/properties${queryString}`);
  },

  async getPropertyById(id: string): Promise<{
    property: Property;
    reviews: Review[];
    similar: Property[];
  }> {
    return request(`/properties/${id}`);
  },

  async compareProperties(ids: string[]): Promise<{ properties: Property[] }> {
    return request(`/properties/compare?ids=${ids.join(',')}`);
  },

  async getMyListings(): Promise<{ properties: Property[] }> {
    return request('/properties/owner/my-listings');
  },

  async createProperty(propertyData: Partial<Property>): Promise<{
    message: string;
    property: Property;
  }> {
    return request('/properties', {
      method: 'POST',
      body: JSON.stringify(propertyData),
    });
  },

  async updateProperty(id: string, propertyData: Partial<Property>): Promise<{
    message: string;
    property: Property;
  }> {
    return request(`/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(propertyData),
    });
  },

  async deleteProperty(id: string): Promise<{ message: string }> {
    return request(`/properties/${id}`, {
      method: 'DELETE',
    });
  },

  // Reviews
  async getPropertyReviews(propertyId: string): Promise<{ reviews: Review[] }> {
    return request(`/reviews/property/${propertyId}`);
  },

  async submitReview(reviewData: {
    propertyId: string;
    ratings: {
      cleanliness: number;
      foodQuality: number;
      safety: number;
      location: number;
      facilities: number;
      valueForMoney: number;
      overall: number;
    };
    comment: string;
    pros?: string;
    cons?: string;
    photos?: string[];
  }): Promise<{ message: string; review: Review }> {
    return request('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  async getMyReviews(): Promise<{ reviews: Review[] }> {
    return request('/reviews/my-reviews');
  },

  // Inquiries
  async submitInquiry(inquiryData: {
    propertyId: string;
    message: string;
    moveInDate?: string;
    sharingPreference?: string;
    phone?: string;
  }): Promise<{ message: string; inquiry: Inquiry }> {
    return request('/inquiries', {
      method: 'POST',
      body: JSON.stringify(inquiryData),
    });
  },

  async getMyInquiries(): Promise<{ inquiries: Inquiry[] }> {
    return request('/inquiries/my-inquiries');
  },

  async getOwnerInquiries(): Promise<{ inquiries: Inquiry[] }> {
    return request('/inquiries/owner-inquiries');
  },

  async updateInquiryStatus(
    id: string,
    status: 'pending' | 'contacted' | 'resolved'
  ): Promise<{ message: string; inquiry: Inquiry }> {
    return request(`/inquiries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Admin
  async getAdminStats(): Promise<{ stats: PlatformStats }> {
    return request('/admin/stats');
  },

  async getAdminProperties(status?: string): Promise<{ properties: Property[] }> {
    const q = status ? `?status=${status}` : '';
    return request(`/admin/properties${q}`);
  },

  async updateAdminPropertyStatus(
    id: string,
    status: 'approved' | 'rejected' | 'pending',
    rejectionReason?: string
  ): Promise<{ message: string; property: Property }> {
    return request(`/admin/properties/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, rejectionReason }),
    });
  },

  async toggleAdminFeatureProperty(id: string): Promise<{
    message: string;
    property: Property;
  }> {
    return request(`/admin/properties/${id}/feature`, {
      method: 'PATCH',
    });
  },

  async getAdminReviews(status?: string): Promise<{ reviews: Review[] }> {
    const q = status ? `?status=${status}` : '';
    return request(`/admin/reviews${q}`);
  },

  async updateAdminReviewStatus(
    id: string,
    status: 'approved' | 'rejected' | 'pending',
    rejectionReason?: string
  ): Promise<{ message: string; review: Review }> {
    return request(`/admin/reviews/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, rejectionReason }),
    });
  },

  async getAdminUsers(): Promise<{ users: User[] }> {
    return request('/admin/users');
  },
};
