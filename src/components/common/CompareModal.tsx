import React from 'react';
import { X, Check, Minus, Star, MapPin, Trash2, ArrowRight } from 'lucide-react';
import { Property } from '../../types/index.ts';
import { useCompare } from '../../context/CompareContext.tsx';

interface CompareModalProps {
  onViewProperty: (property: Property) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({ onViewProperty }) => {
  const { compareList, removeFromCompare, clearCompare, isCompareModalOpen, closeCompareModal } = useCompare();

  if (!isCompareModalOpen) return null;

  const keyAmenities = [
    'Wi-Fi',
    'Food / Mess',
    'Attached Washroom',
    'Air Conditioner (AC)',
    'Laundry',
    'CCTV Security',
    'Power Backup',
    'Two-Wheeler Parking',
  ];

  const hasAmenity = (property: Property, amenityKeyword: string): boolean => {
    return property.amenities.some((a) => a.toLowerCase().includes(amenityKeyword.toLowerCase()));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-8 border border-slate-200 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Compare Accommodations</h3>
            <p className="text-xs text-slate-500">
              Comparing {compareList.length} of 3 properties side by side
            </p>
          </div>

          <div className="flex items-center gap-3">
            {compareList.length > 0 && (
              <button
                onClick={clearCompare}
                className="text-xs text-slate-500 hover:text-rose-600 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
            <button
              onClick={closeCompareModal}
              className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 flex items-center justify-center text-slate-600 border border-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body / Table */}
        <div className="p-6 overflow-x-auto flex-1">
          {compareList.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-base font-semibold text-slate-600 mb-1">No accommodations selected yet</p>
              <p className="text-xs">Click the comparison icon on any property card to compare them side by side.</p>
            </div>
          ) : (
            <div className="min-w-[650px]">
              {/* Properties Cards Header Row */}
              <div className="grid grid-cols-4 gap-4 pb-6 border-b border-slate-200">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider self-end pb-2">
                  Feature
                </div>
                {compareList.map((prop) => (
                  <div key={prop.id} className="relative bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <button
                      onClick={() => removeFromCompare(prop.id)}
                      className="absolute top-2 right-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Remove"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-16/10 object-cover rounded-xl mb-2"
                    />
                    <div className="text-[11px] font-bold text-teal-700 uppercase tracking-wide">
                      {prop.category}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-1 mb-1">{prop.title}</h4>
                    <p className="text-xs text-slate-500 mb-2">{prop.locality}, Pune</p>
                    <button
                      onClick={() => {
                        closeCompareModal();
                        onViewProperty(prop);
                      }}
                      className="w-full py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Rows */}
              <div className="divide-y divide-slate-100 text-xs">
                {/* Monthly Rent */}
                <div className="grid grid-cols-4 gap-4 py-3.5 items-center">
                  <span className="font-semibold text-slate-700">Monthly Rent</span>
                  {compareList.map((p) => (
                    <div key={p.id} className="font-bold text-slate-900 text-sm tabular-nums">
                      ₹{p.price.toLocaleString('en-IN')}{' '}
                      <span className="text-xs font-normal text-slate-500">/ mo</span>
                    </div>
                  ))}
                </div>

                {/* Security Deposit */}
                <div className="grid grid-cols-4 gap-4 py-3.5 items-center">
                  <span className="font-semibold text-slate-700">Security Deposit</span>
                  {compareList.map((p) => (
                    <div key={p.id} className="tabular-nums text-slate-700">
                      ₹{p.deposit.toLocaleString('en-IN')}
                    </div>
                  ))}
                </div>

                {/* Gender Preference */}
                <div className="grid grid-cols-4 gap-4 py-3.5 items-center">
                  <span className="font-semibold text-slate-700">Gender Policy</span>
                  {compareList.map((p) => (
                    <div key={p.id} className="capitalize text-slate-700 font-medium">
                      {p.genderPreference === 'boys' ? 'Boys Only' : p.genderPreference === 'girls' ? 'Girls Only' : 'Co-ed / Any'}
                    </div>
                  ))}
                </div>

                {/* Nearest College */}
                <div className="grid grid-cols-4 gap-4 py-3.5 items-center">
                  <span className="font-semibold text-slate-700">Nearest College</span>
                  {compareList.map((p) => (
                    <div key={p.id} className="text-teal-700 font-medium">
                      {p.nearestColleges?.[0]
                        ? `${p.nearestColleges[0].distanceKm} km (${p.nearestColleges[0].name})`
                        : 'Near college zone'}
                    </div>
                  ))}
                </div>

                {/* Overall Rating */}
                <div className="grid grid-cols-4 gap-4 py-3.5 items-center">
                  <span className="font-semibold text-slate-700">Student Rating</span>
                  {compareList.map((p) => (
                    <div key={p.id} className="flex items-center gap-1.5 text-slate-900 font-bold">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span className="tabular-nums">{p.rating > 0 ? p.rating : 'New'}</span>
                      <span className="text-slate-400 font-normal">({p.reviewCount} reviews)</span>
                    </div>
                  ))}
                </div>

                {/* Room / Seat Types */}
                <div className="grid grid-cols-4 gap-4 py-3.5 items-center">
                  <span className="font-semibold text-slate-700">Room Options</span>
                  {compareList.map((p) => (
                    <div key={p.id} className="space-y-1">
                      {p.roomTypes.map((rt) => (
                        <div key={rt.type} className="text-[11px] text-slate-600">
                          {rt.type} (₹{rt.price}) -{' '}
                          <span className="text-teal-700 font-semibold">{rt.availableSeats} left</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Amenities comparison */}
                {keyAmenities.map((amenity) => (
                  <div key={amenity} className="grid grid-cols-4 gap-4 py-3 items-center">
                    <span className="font-medium text-slate-600">{amenity}</span>
                    {compareList.map((p) => (
                      <div key={p.id}>
                        {hasAmenity(p, amenity) ? (
                          <div className="flex items-center gap-1 text-teal-700 font-medium">
                            <Check className="w-4 h-4 text-teal-600" />
                            <span>Included</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-slate-400">
                            <Minus className="w-4 h-4 text-slate-300" />
                            <span>Not available</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}

                {/* Owner info */}
                <div className="grid grid-cols-4 gap-4 py-3.5 items-center">
                  <span className="font-semibold text-slate-700">Owner Contact</span>
                  {compareList.map((p) => (
                    <div key={p.id} className="text-slate-700">
                      <p className="font-medium">{p.ownerName}</p>
                      <p className="text-slate-500 text-[11px]">{p.ownerPhone}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
