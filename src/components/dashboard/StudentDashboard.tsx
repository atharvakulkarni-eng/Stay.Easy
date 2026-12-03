import React, { useState, useEffect } from 'react';
import {
  Heart,
  MessageSquare,
  Star,
  User as UserIcon,
  GraduationCap,
  Phone,
  Mail,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { Property, Inquiry, Review } from '../../types/index.ts';
import { api } from '../../services/api.ts';
import { PropertyCard } from '../common/PropertyCard.tsx';

interface StudentDashboardProps {
  onViewProperty: (property: Property) => void;
  onExploreStays: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  onViewProperty,
  onExploreStays,
}) => {
  const { user, refreshUser } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'saved' | 'inquiries' | 'reviews' | 'profile'>('saved');

  const [savedProperties, setSavedProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [college, setCollege] = useState(user?.college || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [propRes, inqRes, revRes] = await Promise.all([
          api.getProperties(),
          api.getMyInquiries().catch(() => ({ inquiries: [] })),
          api.getMyReviews().catch(() => ({ reviews: [] })),
        ]);

        const savedIds = user?.savedPropertyIds || [];
        setSavedProperties(propRes.properties.filter((p) => savedIds.includes(p.id)));
        setInquiries(inqRes.inquiries || []);
        setReviews(revRes.reviews || []);
      } catch (err) {
        console.error('Failed to load student dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(null);
    try {
      await api.updateProfile({ name, mobile, college });
      await refreshUser();
      setProfileSuccess('Profile details saved successfully.');
    } catch {
      alert('Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-teal-300 uppercase tracking-wider bg-teal-950/60 px-2.5 py-0.5 rounded border border-teal-800/60">
              Student Account
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
            <span className="flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
              <span>{user?.college || 'Pune College Student'}</span>
            </span>
            <span>·</span>
            <span>{user?.email}</span>
          </div>
        </div>

        <button
          onClick={onExploreStays}
          className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs whitespace-nowrap"
        >
          Explore More Stays
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('saved')}
          className={`px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'saved'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Heart className="w-4 h-4 text-rose-500" />
          <span>Saved Shortlist ({savedProperties.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('inquiries')}
          className={`px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'inquiries'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-teal-500" />
          <span>My Inquiries ({inquiries.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('reviews')}
          className={`px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'reviews'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Star className="w-4 h-4 text-amber-500" />
          <span>My Reviews ({reviews.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('profile')}
          className={`px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'profile'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <UserIcon className="w-4 h-4 text-indigo-500" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* Tab 1: Saved Stays */}
      {activeSubTab === 'saved' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Your Shortlisted Accommodations</h2>
            <span className="text-xs text-slate-500">{savedProperties.length} properties saved</span>
          </div>

          {savedProperties.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">Your shortlist is empty</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Explore student PGs, hostels, flats, and mess services near your campus and click the heart icon to save them for later comparison.
              </p>
              <button
                onClick={onExploreStays}
                className="mt-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Browse Stays
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedProperties.map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  onViewDetails={onViewProperty}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Inquiries Sent */}
      {activeSubTab === 'inquiries' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Owner Inquiries &amp; Visit Requests</h2>
            <span className="text-xs text-slate-500">{inquiries.length} submitted</span>
          </div>

          {inquiries.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
              <MessageSquare className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">No inquiries sent yet</p>
              <p className="text-xs text-slate-500">Contact owners directly from any property page to schedule room visits.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div key={inq.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{inq.propertyTitle}</h4>
                      <p className="text-[11px] text-slate-400">
                        Move-in date: <span className="font-semibold text-slate-700">{inq.moveInDate}</span> · Sharing preference: {inq.sharingPreference}
                      </p>
                    </div>

                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                        inq.status === 'contacted'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : inq.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {inq.status === 'contacted' ? 'Owner Contacted' : inq.status === 'resolved' ? 'Confirmed / Resolved' : 'Pending Owner Reply'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    "{inq.message}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: My Reviews */}
      {activeSubTab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Your Submitted Accommodation Reviews</h2>
            <span className="text-xs text-slate-500">{reviews.length} reviews</span>
          </div>

          {reviews.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
              <Star className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">You haven't written any reviews yet</p>
              <p className="text-xs text-slate-500">Visit any accommodation you've experienced to leave an honest review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{rev.propertyTitle}</h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="font-bold text-slate-800">{rev.ratings.overall}/5</span>
                        <span>·</span>
                        <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                        rev.status === 'approved'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : rev.status === 'rejected'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {rev.status === 'approved' ? 'Published' : rev.status === 'rejected' ? 'Rejected' : 'Queued for Moderation'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Profile Settings */}
      {activeSubTab === 'profile' && (
        <div className="max-w-xl bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Student Profile Information</h2>
            <p className="text-xs text-slate-500">Manage your details used for owner inquiries and verified reviews</p>
          </div>

          {profileSuccess && (
            <div className="p-3 bg-teal-50 text-teal-800 text-xs rounded-xl border border-teal-200 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-teal-600" />
              <span>{profileSuccess}</span>
            </div>
          )}

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Account ID)</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Contact</label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">College / University</label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="e.g. PCCOER Ravet, Pune"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
              />
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              {profileSaving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
