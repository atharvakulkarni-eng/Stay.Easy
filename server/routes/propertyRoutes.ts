import { Router, Response } from 'express';
import crypto from 'crypto';
import { db } from '../db.ts';
import { authenticate, optionalAuthenticate, requireRole, AuthenticatedRequest } from '../middleware/auth.ts';
import { Property, PropertyCategory, GenderPreference } from '../../src/types/index.ts';

export const propertyRouter = Router();

// Get public approved properties with filtering & sorting
propertyRouter.get('/', optionalAuthenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      category,
      locality,
      college,
      minPrice,
      maxPrice,
      genderPreference,
      amenities,
      minRating,
      search,
      foodIncluded,
      attachedBathroom,
      rentFrequency,
      maxDistanceKm,
      sortBy,
    } = req.query;

    let properties = db.getProperties(false); // Only approved properties for public search

    // Category filter
    if (category && category !== 'all') {
      properties = properties.filter((p) => p.category === category);
    }

    // Locality filter
    if (locality && locality !== 'all') {
      properties = properties.filter(
        (p) => p.locality.toLowerCase() === (locality as string).toLowerCase()
      );
    }

    // College filter (check if property lists distance or address mentions college)
    if (college && college !== 'all') {
      const targetCollege = (college as string).toLowerCase();
      properties = properties.filter((p) =>
        p.nearestColleges.some((c) => c.name.toLowerCase().includes(targetCollege)) ||
        p.description.toLowerCase().includes(targetCollege) ||
        p.address.toLowerCase().includes(targetCollege)
      );
    }

    // Price range
    if (minPrice) {
      const min = Number(minPrice);
      if (!isNaN(min)) {
        properties = properties.filter((p) => p.price >= min);
      }
    }
    if (maxPrice) {
      const max = Number(maxPrice);
      if (!isNaN(max)) {
        properties = properties.filter((p) => p.price <= max);
      }
    }

    // Gender preference
    if (genderPreference && genderPreference !== 'any') {
      properties = properties.filter(
        (p) => p.genderPreference === genderPreference || p.genderPreference === 'any' || p.genderPreference === 'coed'
      );
    }

    // Food included filter
    if (foodIncluded && foodIncluded !== 'all') {
      if (foodIncluded === 'included') {
        properties = properties.filter(
          (p) => p.foodIncluded === true || p.category === 'mess' || p.amenities.some((a) => a.toLowerCase().includes('food'))
        );
      } else if (foodIncluded === 'not_included') {
        properties = properties.filter(
          (p) => p.foodIncluded === false || (!p.foodIncluded && p.category !== 'mess' && !p.amenities.some((a) => a.toLowerCase().includes('food included')))
        );
      }
    }

    // Attached bathroom filter
    if (attachedBathroom === 'true') {
      properties = properties.filter(
        (p) => p.attachedBathroom === true || p.amenities.some((a) => a.toLowerCase().includes('attached washroom') || a.toLowerCase().includes('attached bathroom'))
      );
    }

    // Rent frequency filter
    if (rentFrequency && rentFrequency !== 'all') {
      properties = properties.filter((p) => {
        const freq = p.rentFrequency || 'month';
        return freq === rentFrequency;
      });
    }

    // Distance threshold from college
    if (maxDistanceKm) {
      const maxDist = Number(maxDistanceKm);
      if (!isNaN(maxDist)) {
        properties = properties.filter((p) =>
          p.nearestColleges.some((c) => c.distanceKm <= maxDist)
        );
      }
    }

    // Amenities (comma separated or array)
    if (amenities) {
      const reqAmenities = Array.isArray(amenities)
        ? (amenities as string[])
        : (amenities as string).split(',').map((a) => a.trim());
      
      properties = properties.filter((p) =>
        reqAmenities.every((reqA) =>
          p.amenities.some((a) => a.toLowerCase().includes(reqA.toLowerCase()))
        )
      );
    }

    // Min Rating
    if (minRating) {
      const ratingThreshold = Number(minRating);
      if (!isNaN(ratingThreshold)) {
        properties = properties.filter((p) => p.rating >= ratingThreshold);
      }
    }

    // Search query (searching title, locality, address, ownerName, operatedBy, description, colleges)
    if (search) {
      const q = (search as string).toLowerCase().trim();
      properties = properties.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.ownerName.toLowerCase().includes(q) ||
          (p.operatedBy && p.operatedBy.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q) ||
          p.nearestColleges.some((c) => c.name.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (sortBy === 'price_asc') {
      properties.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      properties.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating_desc') {
      properties.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else {
      // Default: newest / featured first
      properties.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }

    res.json({
      count: properties.length,
      properties,
    });
  } catch (err) {
    console.error('Fetch properties error:', err);
    res.status(500).json({ message: 'Failed to retrieve accommodation listings.' });
  }
});

// Compare multiple properties by IDs
propertyRouter.get('/compare', (req, res: Response) => {
  try {
    const idsQuery = req.query.ids as string;
    if (!idsQuery) {
      res.status(400).json({ message: 'Property IDs are required for comparison.' });
      return;
    }
    const ids = idsQuery.split(',').map((id) => id.trim()).slice(0, 3);
    const properties = ids
      .map((id) => db.findPropertyById(id))
      .filter((p): p is Property => Boolean(p));

    res.json({ properties });
  } catch (err) {
    console.error('Compare properties error:', err);
    res.status(500).json({ message: 'Failed to retrieve comparison data.' });
  }
});

// Owner's listings (approved, pending, rejected)
propertyRouter.get('/owner/my-listings', authenticate, requireRole(['owner', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const all = db.getProperties(true);
    const ownerListings = req.user!.role === 'admin'
      ? all
      : all.filter((p) => p.ownerId === req.user!.id);

    res.json({ properties: ownerListings });
  } catch (err) {
    console.error('Owner listings error:', err);
    res.status(500).json({ message: 'Failed to fetch owner listings.' });
  }
});

// Get single property by ID
propertyRouter.get('/:id', optionalAuthenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const property = db.findPropertyById(req.params.id);
    if (!property) {
      res.status(404).json({ message: 'Accommodation listing not found.' });
      return;
    }

    // Only allow public viewing if approved, or if the requester is the owner or an admin
    const isOwnerOrAdmin = req.user && (req.user.id === property.ownerId || req.user.role === 'admin');
    if (property.status !== 'approved' && !isOwnerOrAdmin) {
      res.status(403).json({ message: 'This accommodation listing is pending verification and is not yet publicly visible.' });
      return;
    }

    // Get approved reviews for this property
    const reviews = db.getReviews(property.id, false);

    // Get similar properties in same locality or category
    const similar = db
      .getProperties(false)
      .filter((p) => p.id !== property.id && (p.category === property.category || p.locality === property.locality))
      .slice(0, 3);

    res.json({
      property,
      reviews,
      similar,
    });
  } catch (err) {
    console.error('Get property error:', err);
    res.status(500).json({ message: 'Failed to retrieve listing details.' });
  }
});

// Create new property listing (Owner or Admin)
propertyRouter.post('/', authenticate, requireRole(['owner', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      title,
      category,
      description,
      price,
      deposit,
      genderPreference,
      address,
      locality,
      pincode,
      coordinates,
      nearestColleges,
      images,
      amenities,
      roomTypes,
      messDetails,
      rules,
      ownerPhone,
      ownerWhatsApp,
    } = req.body;

    if (!title || !category || !price || !address || !locality) {
      res.status(400).json({ message: 'Please provide all mandatory property information (title, category, price, address, locality).' });
      return;
    }

    const defaultImages = {
      pg: '/src/assets/images/category_pg_bedroom_1796306483415.jpg',
      hostel: '/src/assets/images/category_hostel_room_1796306483295.jpg',
      mess: '/src/assets/images/category_mess_dining_1796306484502.jpg',
      flat: '/src/assets/images/category_student_flat_1796306484431.jpg',
    };

    const newProperty: Property = {
      id: `prop-${category}-${crypto.randomUUID().slice(0, 8)}`,
      title: title.trim(),
      category: category as PropertyCategory,
      description: description?.trim() || '',
      price: Number(price),
      deposit: Number(deposit || 0),
      currency: '₹',
      genderPreference: (genderPreference as GenderPreference) || 'any',
      address: address.trim(),
      locality: locality.trim(),
      pincode: pincode?.trim() || '411033',
      coordinates: coordinates || { lat: 18.6186, lng: 73.7497 },
      nearestColleges: nearestColleges && Array.isArray(nearestColleges) ? nearestColleges : [
        { name: 'PCCOER Ravet / DY Patil', distanceKm: 1.5 },
      ],
      images: images && images.length > 0 ? images : [defaultImages[category as keyof typeof defaultImages] || defaultImages.pg],
      amenities: amenities || ['Wi-Fi', 'Attached Washroom', 'CCTV Security'],
      roomTypes: roomTypes || [{ type: 'Standard Room', price: Number(price), availableSeats: 2, totalSeats: 4 }],
      messDetails: category === 'mess' ? messDetails : undefined,
      rules: rules || ['Curfew: 10:30 PM', 'No smoking/alcohol on premises'],
      ownerId: req.user!.id,
      ownerName: req.user!.name,
      ownerPhone: ownerPhone || '+91 98230 45678',
      ownerWhatsApp: ownerWhatsApp || ownerPhone,
      status: req.user!.role === 'admin' ? 'approved' : 'pending', // Pending approval for owner submissions
      isVerified: req.user!.role === 'admin',
      rating: 0,
      reviewCount: 0,
      featured: false,
      createdAt: new Date().toISOString(),
    };

    db.createProperty(newProperty);

    res.status(201).json({
      message: req.user!.role === 'admin' 
        ? 'Property listed and approved successfully!' 
        : 'Property submitted! It is currently Pending Approval by our verification team.',
      property: newProperty,
    });
  } catch (err) {
    console.error('Create property error:', err);
    res.status(500).json({ message: 'Failed to create property listing.' });
  }
});

// Update Property Listing
propertyRouter.put('/:id', authenticate, requireRole(['owner', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const existing = db.findPropertyById(req.params.id);
    if (!existing) {
      res.status(404).json({ message: 'Property not found.' });
      return;
    }

    if (existing.ownerId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ message: 'You do not have permission to edit this listing.' });
      return;
    }

    const updated = db.updateProperty(req.params.id, {
      ...req.body,
      // If owner edits an approved listing, it can retain or re-verify depending on policy
      ...(req.user!.role !== 'admin' && req.body.status && { status: existing.status }),
    });

    res.json({
      message: 'Property updated successfully.',
      property: updated,
    });
  } catch (err) {
    console.error('Update property error:', err);
    res.status(500).json({ message: 'Failed to update property.' });
  }
});

// Delete Property Listing
propertyRouter.delete('/:id', authenticate, requireRole(['owner', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const existing = db.findPropertyById(req.params.id);
    if (!existing) {
      res.status(404).json({ message: 'Property not found.' });
      return;
    }

    if (existing.ownerId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ message: 'You do not have permission to delete this listing.' });
      return;
    }

    db.deleteProperty(req.params.id);
    res.json({ message: 'Property listing deleted successfully.' });
  } catch (err) {
    console.error('Delete property error:', err);
    res.status(500).json({ message: 'Failed to delete listing.' });
  }
});
