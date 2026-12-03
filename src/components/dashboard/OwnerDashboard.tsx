import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Building2,
  Users,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Edit,
  Trash2,
  Phone,
  Calendar,
  X,
  Upload,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { Property, Inquiry, PropertyCategory, GenderPreference } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface OwnerDashboardProps {
  onViewProperty: (property: Property) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ onViewProperty }) => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  // Listing wizard modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);

  // New property form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('pg');
  const [genderPreference, setGenderPreference] = useState<GenderPreference>('boys');
  const [locality, setLocality] = useState('Tathawade');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('8000');
  const [deposit, setDeposit] = useState('12000');
  const [description, setDescription] = useState('');
  const [collegeName, setCollegeName] = useState('JSPM Imperial College');
  const [collegeDist, setCollegeDist] = useState('0.5');
  const [ownerPhone, setOwnerPhone] = useState(user?.mobile || '+91 98230 45678');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    'High-Speed Wi-Fi',
    'Attached Washroom',
    '3 Times Food Included',
    'CCTV Security',
    'Power Backup',
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [propsRes, inqsRes] = await Promise.all([
        api.getMyListings(),
        api.getOwnerInquiries().catch(() => ({ inquiries: [] })),
      ]);
      setProperties(propsRes.properties || []);
      setInquiries(inqsRes.inquiries || []);
    } catch (err) {
      console.error('Failed to load owner data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingPropertyId(null);
    setTitle('');
    setCategory('pg');
    setGenderPreference('boys');
    setLocality('Tathawade');
    setAddress('');
    setPrice('8500');
    setDeposit('15000');
    setDescription('');
    setSuccessMessage(null);
    setModalOpen(true);
  };

  const handleToggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const handleSubmitProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim() || !price) {
      alert('Please fill all mandatory property fields.');
      return;
    }

    setSubmitting(true);
    try {
      const propertyPayload = {
        title: title.trim(),
        category,
        genderPreference,
        locality,
        address: address.trim(),
        price: Number(price),
        deposit: Number(deposit || 0),
        description: description.trim(),
        nearestColleges: [{ name: collegeName.trim(), distanceKm: Number(collegeDist) || 1.0 }],
        amenities: selectedAmenities,
        ownerPhone: ownerPhone.trim(),
        ownerWhatsApp: ownerPhone.trim(),
      };

      if (editingPropertyId) {
        await api.updateProperty(editingPropertyId, propertyPayload);
      } else {
        await api.createProperty(propertyPayload);
      }

      setSuccessMessage(
        user?.role === 'admin'
          ? 'Property saved and published!'
          : 'Property submitted! It is now pending verification by our admin team before becoming visible to students.'
      );
      await loadData();
      setTimeout(() => {
        setModalOpen(false);
        setSuccessMessage(null);
      }, 1500);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save property');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (confirm('Are you sure you want to permanently delete this accommodation listing?')) {
      try {
        await api.deleteProperty(id);
        loadData();
      } catch {
        alert('Failed to delete property.');
      }
    }
  };

  const handleUpdateInquiryStatus = async (inquiryId: string, status: 'pending' | 'contacted' | 'resolved') => {
    try {
      await api.updateInquiryStatus(inquiryId, status);
      loadData();
    } catch {
      alert('Failed to update inquiry status.');
    }
  };

  const availableAmenitiesList = [
    'High-Speed Wi-Fi',
    '3 Times Food Included',
    'Attached Washroom',
    'Air Conditioner (AC)',
    'Hot Water Geyser',
    'Study Desk & Ergonomic Chair',
    'Laundry Service',
    'CCTV Security 24/7',
    'Power Backup',
    'RO Water Dispenser',
    'Daily Room Cleaning',
    'Two-Wheeler Parking',
    'Biometric Smart Entry',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-wider bg-teal-950 px-2.5 py-0.5 rounded border border-teal-800">
              Property Partner Dashboard
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Manage Accommodations &amp; Inquiries
          </h1>
          <p className="text-xs text-slate-400">
            Logged in as <span className="font-semibold text-white">{user?.name}</span> ({user?.email})
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center gap-2 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4 text-slate-950" />
          <span>List New Property</span>
        </button>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">Total Properties</span>
          <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {properties.length}
          </div>
          <span className="text-[11px] text-teal-700 font-medium">
            {properties.filter((p) => p.status === 'approved').length} Active &amp; Approved
          </span>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">Pending Admin Verification</span>
          <div className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">
            {properties.filter((p) => p.status === 'pending').length}
          </div>
          <span className="text-[11px] text-slate-400">Under verification review</span>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">Student Inquiries Received</span>
          <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {inquiries.length}
          </div>
          <span className="text-[11px] text-blue-700 font-medium">
            {inquiries.filter((i) => i.status === 'pending').length} Needs Follow-up
          </span>
        </div>
      </div>

      {/* Properties List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Your Accommodation Listings</h2>
          <span className="text-xs text-slate-500">{properties.length} listings registered</span>
        </div>

        {properties.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
            <Building2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <h3 className="text-sm font-bold text-slate-800">You haven't listed any properties yet</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Add your PG, hostel, flat, or mess to connect directly with college students in Pune.
            </p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              List Your First Property
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((prop) => (
              <div
                key={prop.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-16/10 bg-slate-100">
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded shadow-xs uppercase tracking-wide ${
                          prop.status === 'approved'
                            ? 'bg-teal-600 text-white'
                            : prop.status === 'rejected'
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {prop.status === 'approved'
                          ? 'Approved & Live'
                          : prop.status === 'rejected'
                          ? 'Rejected'
                          : 'Pending Approval'}
                      </span>
                    </div>

                    <div className="absolute top-2.5 right-2.5 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                      {prop.category}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{prop.title}</h3>
                    <p className="text-xs text-slate-500">{prop.locality}, Pune</p>
                    <div className="flex items-baseline gap-1 text-sm font-bold text-slate-900">
                      <span>₹{prop.price.toLocaleString('en-IN')}</span>
                      <span className="text-xs font-normal text-slate-500">/ mo</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/50">
                  <button
                    onClick={() => onViewProperty(prop)}
                    className="text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    View Listing
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDeleteProperty(prop.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inquiries Received from Students */}
      <div className="space-y-4 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Student Leads &amp; Inquiries</h2>
            <p className="text-xs text-slate-500">Students interested in visiting or booking your accommodation</p>
          </div>
          <span className="text-xs text-slate-500">{inquiries.length} total</span>
        </div>

        {inquiries.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
            <p className="text-xs">No student inquiries received yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs divide-y divide-slate-100">
            {inquiries.map((inq) => (
              <div key={inq.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{inq.studentName}</span>
                    <span className="text-[11px] text-slate-400">·</span>
                    <span className="text-[11px] text-teal-700 font-medium">{inq.propertyTitle}</span>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    "{inq.message}"
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{inq.studentPhone || 'No phone'}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Move-in: {inq.moveInDate}</span>
                    </span>
                    <span>Preference: {inq.sharingPreference}</span>
                  </div>
                </div>

                {/* Status action buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      handleUpdateInquiryStatus(inq.id, e.target.value as 'pending' | 'contacted' | 'resolved')
                    }
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-hidden focus:border-teal-600"
                  >
                    <option value="pending">Pending Reply</option>
                    <option value="contacted">Mark as Contacted</option>
                    <option value="resolved">Resolved / Booked</option>
                  </select>

                  <a
                    href={`tel:${inq.studentPhone}`}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700"
                    title="Call Student"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: List / Edit Property Wizard */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-8 border border-slate-200 max-h-[90vh] flex flex-col">
            
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-lg font-bold text-slate-900">List New Student Accommodation</h3>
                <p className="text-xs text-slate-500">Provide accurate details for student verification</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 flex items-center justify-center text-slate-600 border border-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitProperty} className="p-6 overflow-y-auto flex-1 space-y-5">
              {successMessage && (
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property Title / Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Silver Crest Luxury Student PG"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                />
              </div>

              {/* Category & Gender */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Accommodation Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 bg-white"
                  >
                    <option value="pg">Paying Guest (PG)</option>
                    <option value="hostel">Hostel</option>
                    <option value="mess">Mess &amp; Food Service</option>
                    <option value="flat">Shared Student Flat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Gender Policy
                  </label>
                  <select
                    value={genderPreference}
                    onChange={(e) => setGenderPreference(e.target.value as GenderPreference)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 bg-white"
                  >
                    <option value="boys">Boys Only</option>
                    <option value="girls">Girls Only</option>
                    <option value="coed">Co-ed / Any</option>
                  </select>
                </div>
              </div>

              {/* Locality & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pune Student Locality *
                  </label>
                  <select
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 bg-white"
                  >
                    <option value="Tathawade">Tathawade (near JSPM / Indira)</option>
                    <option value="Ravet">Ravet (near PCCOER / DY Patil)</option>
                    <option value="Wakad">Wakad (near Balaji / Colleges)</option>
                    <option value="Parandwadi">Parandwadi (Engineering zone)</option>
                    <option value="Hinjewadi">Hinjewadi (IT &amp; Symbiosis)</option>
                    <option value="Talegaon">Talegaon Dabhade</option>
                    <option value="Pimpri">Pimpri Chinchwad</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Address &amp; Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Near JSPM Gate 2, Ashok Nagar"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Monthly Rent / Plan (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="8500"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    value={deposit}
                    onChange={(e) => setDeposit(e.target.value)}
                    placeholder="15000"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Distance to Key College */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nearest College Name
                  </label>
                  <input
                    type="text"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    placeholder="e.g. PCCOER Ravet"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Distance in KM
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={collegeDist}
                    onChange={(e) => setCollegeDist(e.target.value)}
                    placeholder="0.5"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail the room environment, ventilation, food quality, Wi-Fi speeds, etc."
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 resize-none"
                />
              </div>

              {/* Amenities Checklist */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Select Included Amenities &amp; Services
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availableAmenitiesList.map((amenity) => {
                    const checked = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`p-2 rounded-lg text-[11px] font-medium border text-left flex items-center gap-1.5 transition-colors cursor-pointer ${
                          checked
                            ? 'bg-teal-50 border-teal-300 text-teal-800'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div
                          className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0 ${
                            checked ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <span className="text-[10px]">✓</span>}
                        </div>
                        <span className="truncate">{amenity}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Owner Contact */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Owner Phone / WhatsApp Contact *
                </label>
                <input
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="+91 98230 45678"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Accommodation for Verification'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
