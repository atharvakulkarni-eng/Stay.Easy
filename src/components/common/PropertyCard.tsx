import React, { useState } from 'react';
import { Heart, Star, MapPin, CheckCircle, Scale, Users, Utensils, Wifi, Shield, ArrowRight } from 'lucide-react';
import { Property } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useCompare } from '../../context/CompareContext.tsx';

interface PropertyCardProps {
  property: Property;
  onViewDetails: (property: Property) => void;
  onOpenAuthRequired?: () => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onViewDetails,
  onOpenAuthRequired,
}) => {
  const { user, isSaved, toggleSaveProperty } = useAuth();
  const { addToCompare, isInCompare } = useCompare();
  const [imageError, setImageError] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const saved = isSaved(property.id);
  const inCompare = isInCompare(property.id);

  const handleSaveClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      if (onOpenAuthRequired) onOpenAuthRequired();
      return;
    }
    setSaveLoading(true);
    await toggleSaveProperty(property.id);
    setSaveLoading(false);
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCompare(property);
  };

  const categoryLabels = {
    pg: 'Paying Guest (PG)',
    hostel: 'Student Hostel',
    mess: 'Mess & Food Service',
    flat: 'Shared Student Flat',
  };

  const genderLabels = {
    boys: 'Boys Only',
    girls: 'Girls Only',
    coed: 'Co-ed (Separate Wings)',
    any: 'Any Gender',
  };

  const primaryCollege = property.nearestColleges?.[0];
  const formattedDistance = primaryCollege
    ? primaryCollege.distanceKm < 1
      ? `${Math.round(primaryCollege.distanceKm * 1000)} metres`
      : `${primaryCollege.distanceKm} km`
    : null;

  const isYearly = property.rentFrequency === 'year';

  return (
    <div
      onClick={() => onViewDetails(property)}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-teal-300 transition-all flex flex-col cursor-pointer"
    >
      {/* Image container */}
      <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
        {!imageError && property.images?.[0] ? (
          <img
            src={property.images[0]}
            alt={property.title}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4 text-center">
            <Utensils className="w-8 h-8 mb-1 text-slate-300" />
            <span className="text-xs font-medium text-slate-500">{property.title}</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
          {property.isVerified && (
            <div className="bg-white/95 backdrop-blur-xs text-teal-800 text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-xs flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-teal-600 fill-teal-100" />
              <span>Verified Stay</span>
            </div>
          )}
          {property.genderPreference && (
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded shadow-xs backdrop-blur-xs ${
              property.genderPreference === 'boys'
                ? 'bg-blue-600/90 text-white'
                : property.genderPreference === 'girls'
                ? 'bg-pink-600/90 text-white'
                : 'bg-indigo-600/90 text-white'
            }`}>
              {genderLabels[property.genderPreference] || property.genderPreference}
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleSaveClick}
          disabled={saveLoading}
          aria-label={saved ? 'Remove from shortlist' : 'Save to shortlist'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer shadow-xs ${
            saved ? 'bg-rose-50 text-rose-600' : 'bg-white/90 text-slate-600 hover:text-rose-600'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Category banner */}
        <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded">
          {categoryLabels[property.category] || property.category.toUpperCase()}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header row: Locality & Rating */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <div className="flex items-center gap-1 font-medium text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{property.locality}, Pune</span>
            </div>

            {property.rating > 0 ? (
              <div className="flex items-center gap-1 text-slate-900 font-semibold">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="tabular-nums">{property.rating}</span>
                <span className="text-slate-400 font-normal">({property.reviewCount})</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400">New Listing</span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-600 transition-colors line-clamp-1 mb-1">
            {property.title}
          </h3>

          {/* Nearest College Distance */}
          {primaryCollege && (
            <div className="text-xs text-teal-700 font-medium mb-3 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-500"></span>
              <span>{formattedDistance} from {primaryCollege.name}</span>
            </div>
          )}

          {/* Key Feature Badges: Sharing, Food, Bathroom, WiFi */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {property.sharingCapacity && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                <Users className="w-3 h-3 text-slate-500" />
                <span>{property.sharingCapacity} Sharing</span>
              </span>
            )}
            {property.foodIncluded !== undefined && (
              <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded ${
                property.foodIncluded
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                <Utensils className="w-3 h-3" />
                <span>{property.foodIncluded ? 'Mess Included' : 'Food Not Included'}</span>
              </span>
            )}
            {property.attachedBathroom && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-teal-50 text-teal-700 px-2 py-0.5 rounded border border-teal-100">
                <CheckCircle className="w-3 h-3 text-teal-600" />
                <span>Attached Bath</span>
              </span>
            )}
            {property.amenities.some((a) => a.toLowerCase().includes('wi-fi') || a.toLowerCase().includes('wifi')) && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                <Wifi className="w-3 h-3 text-slate-500" />
                <span>Wi-Fi</span>
              </span>
            )}
          </div>
        </div>

        {/* Footer row: Price & Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-slate-400 block font-normal">
              {property.category === 'mess' ? 'Monthly Pass' : isYearly ? 'Annual Fee' : 'Monthly Rent'}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-slate-900 tabular-nums">
                ₹{property.price.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-slate-500">{isYearly ? '/ yr' : '/ mo'}</span>
            </div>
            {isYearly && (
              <span className="text-[10px] text-slate-400 block">
                ≈ ₹{Math.round(property.price / 12).toLocaleString('en-IN')}/mo
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Compare checkbox button */}
            <button
              onClick={handleCompareClick}
              className={`p-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                inCompare
                  ? 'bg-teal-50 border-teal-300 text-teal-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              title={inCompare ? 'Remove from compare' : 'Add to compare'}
            >
              <Scale className="w-3.5 h-3.5" />
            </button>

            {/* View Details CTA */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(property);
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0 shadow-xs"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5 text-teal-300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
