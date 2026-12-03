import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  Star,
  MapPin,
  CheckCircle,
  Phone,
  MessageSquare,
  Users,
  Utensils,
  Shield,
  Clock,
  Sparkles,
  ArrowRight,
  Scale,
  Calendar,
  ArrowLeft,
  Navigation,
  ExternalLink,
} from 'lucide-react';
import { Property, Review } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useCompare } from '../../context/CompareContext.tsx';
import { api } from '../../services/api.ts';
import { InquiryModal } from '../common/InquiryModal.tsx';
import { ReviewModal } from './ReviewModal.tsx';

interface PropertyDetailModalProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectSimilarProperty?: (property: Property) => void;
  onOpenAuthRequired?: () => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  isOpen,
  onClose,
  onSelectSimilarProperty,
  onOpenAuthRequired,
}) => {
  const { user, isSaved, toggleSaveProperty } = useAuth();
  const { addToCompare, isInCompare } = useCompare();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similarProperties, setSimilarProperties] = useState<Property[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    if (property && isOpen) {
      setActiveImageIndex(0);
      setLoadingDetails(true);
      api
        .getPropertyById(property.id)
        .then((data) => {
          setReviews(data.reviews || []);
          setSimilarProperties(data.similar || []);
        })
        .catch((err) => console.error('Failed to load property details:', err))
        .finally(() => setLoadingDetails(false));
    }
  }, [property, isOpen]);

  if (!isOpen || !property) return null;

  const saved = isSaved(property.id);
  const inCompare = isInCompare(property.id);

  const handleSaveToggle = async () => {
    if (!user) {
      if (onOpenAuthRequired) onOpenAuthRequired();
      return;
    }
    await toggleSaveProperty(property.id);
  };

  const handleWriteReviewClick = () => {
    if (!user) {
      if (onOpenAuthRequired) onOpenAuthRequired();
      return;
    }
    setReviewOpen(true);
  };

  const reloadReviews = () => {
    api.getPropertyReviews(property.id).then((res) => {
      setReviews(res.reviews);
    });
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
        <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-slate-200 max-h-[92vh] flex flex-col">
          
          {/* Sticky Header with Action Bar */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white z-10 shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-slate-600" />
                <span>Back</span>
              </button>
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                {property.category.toUpperCase()}
              </span>
              <div className="text-xs text-slate-500 hidden sm:flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{property.locality}, Pune</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => addToCompare(property)}
                className={`p-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  inCompare
                    ? 'bg-teal-50 border-teal-300 text-teal-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Scale className="w-4 h-4" />
                <span className="hidden sm:inline">{inCompare ? 'In Comparison' : 'Compare'}</span>
              </button>

              <button
                onClick={handleSaveToggle}
                className={`p-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  saved
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-white border-slate-200 text-slate-700 hover:text-rose-600'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span className="hidden sm:inline">{saved ? 'Shortlisted' : 'Shortlist'}</span>
              </button>

              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Scrollable Body */}
          <div className="p-6 overflow-y-auto flex-1 space-y-8">
            
            {/* Gallery & Quick Overview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Photo Gallery (7 cols) */}
              <div className="lg:col-span-7 space-y-3">
                <div className="relative aspect-16/10 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={property.images[activeImageIndex] || property.images[0]}
                    alt={property.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {property.isVerified && (
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-teal-800 text-xs font-bold px-3 py-1 rounded-md shadow-xs flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-teal-600 fill-teal-100" />
                      <span>Verified by StayEasy Team</span>
                    </div>
                  )}
                </div>

                {/* Thumbnails */}
                {property.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {property.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                          activeImageIndex === idx ? 'border-teal-600 ring-2 ring-teal-100' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="Thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Price & Summary Card (5 cols) */}
              <div className="lg:col-span-5 bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 leading-snug mb-1.5">
                    {property.title}
                  </h1>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{property.address}</span>
                  </div>
                </div>

                {/* Pricing Box */}
                <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                  <span className="text-[11px] text-slate-400 block mb-0.5">
                    {property.category === 'mess'
                      ? 'Monthly Dining Pass'
                      : property.rentFrequency === 'year'
                      ? 'Annual Rent (All-Inclusive)'
                      : 'Monthly Rent (All-Inclusive)'}
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                      ₹{property.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm font-semibold text-slate-600">
                      {property.rentFrequency === 'year' ? '/ year' : '/ month'}
                    </span>
                  </div>
                  {property.rentFrequency === 'year' && (
                    <div className="text-xs text-teal-700 font-medium mt-1">
                      ≈ ₹{Math.round(property.price / 12).toLocaleString('en-IN')} per month equivalent
                    </div>
                  )}
                  {property.deposit > 0 && (
                    <div className="text-xs text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100">
                      Security Deposit: <span className="font-semibold text-slate-800">₹{property.deposit.toLocaleString('en-IN')}</span> (Refundable)
                    </div>
                  )}
                </div>

                {/* Key Quick Specs Card */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-xs space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-slate-700">
                    <div>
                      <span className="text-slate-400 text-[10px] block">Accommodation</span>
                      <span className="font-semibold text-slate-900 capitalize">
                        {property.genderPreference === 'boys'
                          ? 'Boys'
                          : property.genderPreference === 'girls'
                          ? 'Girls'
                          : 'Co-ed (Separate Wings)'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Sharing</span>
                      <span className="font-semibold text-slate-900">
                        {property.sharingCapacity ? `${property.sharingCapacity} Persons / Room` : 'Available'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Mess / Food</span>
                      <span className={`font-semibold ${property.foodIncluded ? 'text-emerald-700' : 'text-slate-700'}`}>
                        {property.foodIncluded ? 'Included in Rent' : 'Not Included'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Attached Bathroom</span>
                      <span className="font-semibold text-teal-700">
                        {property.attachedBathroom ? 'Yes (Attached)' : 'Common / Attached'}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Electricity & Water: <strong className="text-slate-700">Included</strong></span>
                    <span>Wi-Fi: <strong className="text-slate-700">Included</strong></span>
                  </div>
                </div>

                {/* Rating & Verification */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-900 px-2.5 py-1 rounded-md border border-amber-200 font-bold">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span>{property.rating > 0 ? property.rating : 'New'}</span>
                    </div>
                    <span className="text-slate-500 font-medium">({property.reviewCount} student reviews)</span>
                  </div>
                  <span className="text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                    Verified Listing
                  </span>
                </div>

                {/* Direct Working Action Buttons */}
                <div className="space-y-2 pt-1">
                  {/* Book Now / Send Enquiry Button */}
                  <button
                    onClick={() => setInquiryOpen(true)}
                    className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4 text-teal-400" />
                    <span>Book Now / Send Enquiry</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Contact Owner Phone Button */}
                    {property.ownerPhone && property.ownerPhone !== 'Not provided yet' ? (
                      <a
                        href={`tel:${property.ownerPhone.replace(/[^\d+]/g, '')}`}
                        className="py-2.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 text-center flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <Phone className="w-3.5 h-3.5 text-teal-600" />
                        <span>Contact Owner</span>
                      </a>
                    ) : (
                      <button
                        onClick={() => setInquiryOpen(true)}
                        className="py-2.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 text-center flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>Contact Owner</span>
                      </button>
                    )}

                    {/* WhatsApp Button */}
                    {property.ownerPhone && property.ownerPhone !== 'Not provided yet' ? (
                      <a
                        href={`https://wa.me/${(property.ownerWhatsApp || property.ownerPhone).replace(/\D/g, '').length === 10 ? `91${(property.ownerWhatsApp || property.ownerPhone).replace(/\D/g, '')}` : (property.ownerWhatsApp || property.ownerPhone).replace(/\D/g, '')}?text=${encodeURIComponent(
                          `Hi ${property.ownerName}, I found your property "${property.title}" on StayEasy and would like to inquire about booking/visiting.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    ) : (
                      <button
                        onClick={() => setInquiryOpen(true)}
                        className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                        <span>WhatsApp</span>
                      </button>
                    )}
                  </div>

                  {/* Get Directions (Google Maps) Button */}
                  <a
                    href={
                      property.googleMapsUrl ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${property.title}, ${property.address}`
                      )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 text-center flex items-center justify-center gap-2 transition-colors shadow-2xs"
                  >
                    <Navigation className="w-3.5 h-3.5 text-blue-600" />
                    <span>Get Directions (Google Maps)</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                </div>

                {/* Owner & Operator Details Card */}
                <div className="p-3 bg-slate-100/90 rounded-xl text-xs text-slate-600 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[10px]">Owner:</span>
                    <span className="font-bold text-slate-900">{property.ownerName}</span>
                  </div>
                  {property.operatedBy && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[10px]">Operated By:</span>
                      <span className="font-semibold text-slate-800">{property.operatedBy}</span>
                    </div>
                  )}
                  {property.ownerPhone && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[10px]">Contact:</span>
                      <span className="font-mono text-slate-800">{property.ownerPhone}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="text-slate-400 text-[10px]">Brokerage:</span>
                    <span className="font-semibold text-teal-700">₹0 (Zero Brokerage)</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Proximity to Pune Colleges */}
            {property.nearestColleges && property.nearestColleges.length > 0 && (
              <div className="bg-teal-50/50 p-5 rounded-2xl border border-teal-100">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-600" />
                  <span>Distance to Nearby Pune Engineering &amp; Management Colleges</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {property.nearestColleges.map((col) => (
                    <div key={col.name} className="p-3 bg-white rounded-xl border border-teal-200/60 shadow-2xs">
                      <p className="text-xs font-bold text-slate-900">{col.name}</p>
                      <p className="text-xs font-semibold text-teal-700 mt-0.5">{col.distanceKm} km away</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-2">About This Accommodation</h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                {property.description}
              </p>
            </div>

            {/* Room Options & Seat Availability */}
            {property.roomTypes && property.roomTypes.length > 0 && (
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal-600" />
                  <span>Room Types &amp; Current Availability</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {property.roomTypes.map((rt) => (
                    <div key={rt.type} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-900">{rt.type}</span>
                        <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                          {rt.availableSeats} seats left
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-slate-900">₹{rt.price.toLocaleString('en-IN')}</span>
                        <span className="text-xs text-slate-500">/ mo</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mess details if category is mess or food provided */}
            {property.messDetails && (
              <div className="p-5 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-3">
                <h3 className="text-sm font-bold text-amber-900 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-amber-600" />
                  <span>Mess &amp; Dining Details</span>
                </h3>
                <div className="text-xs text-amber-950/80 space-y-2">
                  <p><span className="font-semibold text-amber-900">Timings:</span> {property.messDetails.timings}</p>
                  <p><span className="font-semibold text-amber-900">Food Type:</span> {property.messDetails.isPureVeg ? '100% Pure Vegetarian' : 'Veg & Non-Veg'}</p>
                  <p><span className="font-semibold text-amber-900">Weekly Menu:</span> {property.messDetails.weeklyMenuSummary}</p>
                </div>
              </div>
            )}

            {/* Facilities & Amenities Grid */}
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3">Included Facilities &amp; Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-2 text-xs text-slate-700 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <CheckCircle className="w-4 h-4 text-teal-600 shrink-0" />
                    <span className="font-medium">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules and Policies */}
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>House Rules &amp; Policies</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                {property.rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Student Reviews & Ratings Section */}
            <div className="pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Student Reviews &amp; Ratings</h3>
                  <p className="text-xs text-slate-500">Moderated feedback from verified college students</p>
                </div>

                <button
                  onClick={handleWriteReviewClick}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Write a Review
                </button>
              </div>

              {/* Review items */}
              {reviews.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 text-slate-400">
                  <Star className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600">No student reviews published yet</p>
                  <p className="text-[11px] text-slate-400">Be the first student to review this accommodation!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-slate-900">{rev.userName}</p>
                          <p className="text-[11px] text-teal-700">{rev.userCollege || 'Student'}</p>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-bold text-slate-900">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{rev.ratings.overall} / 5</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>

                      {(rev.pros || rev.cons) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                          {rev.pros && (
                            <div className="text-teal-800 bg-teal-50/70 p-2 rounded-lg">
                              <span className="font-semibold block">Pros:</span> {rev.pros}
                            </div>
                          )}
                          {rev.cons && (
                            <div className="text-slate-700 bg-slate-100 p-2 rounded-lg">
                              <span className="font-semibold block">Cons:</span> {rev.cons}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Similar Accommodations */}
            {similarProperties.length > 0 && (
              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-base font-bold text-slate-900 mb-4">Similar Accommodations in {property.locality}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {similarProperties.map((sim) => (
                    <div
                      key={sim.id}
                      onClick={() => onSelectSimilarProperty && onSelectSimilarProperty(sim)}
                      className="p-3 rounded-xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer bg-white group"
                    >
                      <img
                        src={sim.images[0]}
                        alt={sim.title}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-16/10 object-cover rounded-lg mb-2"
                      />
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-teal-600 line-clamp-1">
                        {sim.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 mb-1">{sim.locality}</p>
                      <p className="text-xs font-bold text-slate-900">
                        ₹{sim.price.toLocaleString('en-IN')}{' '}
                        <span className="font-normal text-[10px] text-slate-400">/ mo</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* Inquiry Modal */}
      <InquiryModal
        property={property}
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
      />

      {/* Review Modal */}
      <ReviewModal
        property={property}
        isOpen={reviewOpen}
        onClose={() => setReviewOpen(false)}
        onReviewSubmitted={reloadReviews}
      />
    </>
  );
};
