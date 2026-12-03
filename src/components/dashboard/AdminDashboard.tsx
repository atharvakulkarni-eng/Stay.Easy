import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Building2,
  Star,
  MessageSquare,
  Search,
  Filter,
  Eye,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { Property, Review, User, PlatformStats } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface AdminDashboardProps {
  onViewProperty: (property: Property) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onViewProperty }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [activeTab, setActiveTab] = useState<'properties' | 'reviews' | 'users'>('properties');

  // Properties state
  const [properties, setProperties] = useState<Property[]>([]);
  const [propFilter, setPropFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [propSearch, setPropSearch] = useState('');

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  // Users state
  const [usersList, setUsersList] = useState<User[]>([]);
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'student' | 'owner'>('all');

  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, propsRes, reviewsRes, usersRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminProperties(),
        api.getAdminReviews(),
        api.getAdminUsers(),
      ]);
      setStats(statsRes.stats);
      setProperties(propsRes.properties);
      setReviews(reviewsRes.reviews);
      setUsersList(usersRes.users);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleApproveProperty = async (propId: string) => {
    try {
      await api.updateAdminPropertyStatus(propId, 'approved');
      setActionMessage('Property approved! It is now live in student search results.');
      loadAllData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch {
      alert('Failed to approve property.');
    }
  };

  const handleRejectProperty = async (propId: string) => {
    const reason = prompt('Please provide reason for rejection (e.g., Unclear photos, incomplete address):');
    if (reason !== null) {
      try {
        await api.updateAdminPropertyStatus(propId, 'rejected', reason || 'Details unverified');
        setActionMessage('Property listing rejected.');
        loadAllData();
        setTimeout(() => setActionMessage(null), 3000);
      } catch {
        alert('Failed to update status.');
      }
    }
  };

  const handleToggleFeature = async (propId: string) => {
    try {
      await api.toggleAdminFeatureProperty(propId);
      loadAllData();
    } catch {
      alert('Failed to toggle featured status.');
    }
  };

  const handleApproveReview = async (reviewId: string) => {
    try {
      await api.updateAdminReviewStatus(reviewId, 'approved');
      setActionMessage('Review approved and published to accommodation profile.');
      loadAllData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch {
      alert('Failed to approve review.');
    }
  };

  const handleRejectReview = async (reviewId: string) => {
    const reason = prompt('Please enter rejection reason (e.g. Inappropriate language, spam):');
    if (reason !== null) {
      try {
        await api.updateAdminReviewStatus(reviewId, 'rejected', reason || 'Content policy violation');
        setActionMessage('Review rejected.');
        loadAllData();
        setTimeout(() => setActionMessage(null), 3000);
      } catch {
        alert('Failed to reject review.');
      }
    }
  };

  // Filter properties
  const filteredProperties = properties.filter((p) => {
    if (propFilter !== 'all' && p.status !== propFilter) return false;
    if (propSearch) {
      const q = propSearch.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filter reviews
  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter !== 'all' && r.status !== reviewFilter) return false;
    return true;
  });

  // Filter users
  const filteredUsers = usersList.filter((u) => {
    if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Admin Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider bg-indigo-950/80 px-2.5 py-0.5 rounded border border-indigo-800">
              Platform Administration
            </span>
            <span className="text-xs text-slate-400">Strict Server-side Auth Guard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            StayEasy Moderation &amp; Verification Panel
          </h1>
          <p className="text-xs text-slate-400">
            Verify owner listings, moderate student reviews, and inspect registered users across Pune college clusters.
          </p>
        </div>

        <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-xs text-right">
          <p className="text-slate-400 text-[10px]">Logged as Admin:</p>
          <p className="font-bold text-white">{user?.name}</p>
          <p className="text-[11px] text-teal-400 font-mono">admin@stayeasy.com</p>
        </div>
      </div>

      {actionMessage && (
        <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-900 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-teal-600" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* KPI Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] text-slate-500 font-medium block">Total Students</span>
            <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
              {stats.totalStudents}
            </div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] text-slate-500 font-medium block">Total Owners</span>
            <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
              {stats.totalOwners}
            </div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] text-slate-500 font-medium block">All Properties</span>
            <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
              {stats.totalProperties}
            </div>
          </div>

          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 shadow-2xs">
            <span className="text-[11px] text-amber-800 font-semibold block">Pending Approvals</span>
            <div className="text-xl font-bold text-amber-700 mt-1 tabular-nums">
              {stats.pendingProperties}
            </div>
          </div>

          <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200 shadow-2xs">
            <span className="text-[11px] text-indigo-800 font-semibold block">Pending Reviews</span>
            <div className="text-xl font-bold text-indigo-700 mt-1 tabular-nums">
              {stats.pendingReviews}
            </div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[11px] text-slate-500 font-medium block">Student Inquiries</span>
            <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
              {stats.totalInquiries}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('properties')}
          className={`px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'properties'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4 text-teal-400" />
          <span>Properties Queue ({properties.filter((p) => p.status === 'pending').length} Pending)</span>
        </button>

        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'reviews'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Star className="w-4 h-4 text-amber-400" />
          <span>Student Reviews Queue ({reviews.filter((r) => r.status === 'pending').length} Pending)</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'users'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4 text-indigo-400" />
          <span>User Accounts Directory ({usersList.length})</span>
        </button>
      </div>

      {/* Tab 1: Properties Queue */}
      {activeTab === 'properties' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {(['pending', 'approved', 'rejected', 'all'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setPropFilter(st)}
                  className={`px-3 py-1.5 rounded-lg capitalize cursor-pointer font-medium ${
                    propFilter === st
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st === 'all' ? 'All Properties' : `${st} Listings`}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={propSearch}
                onChange={(e) => setPropSearch(e.target.value)}
                placeholder="Search property or owner..."
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
              />
            </div>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
              No properties found matching filter criteria.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs divide-y divide-slate-100">
              {filteredProperties.map((prop) => (
                <div key={prop.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      referrerPolicy="no-referrer"
                      className="w-24 h-18 object-cover rounded-xl shrink-0 bg-slate-100"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          {prop.category}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{prop.title}</h4>
                      </div>

                      <p className="text-xs text-slate-500">
                        {prop.address} · <span className="font-semibold text-slate-700">₹{prop.price.toLocaleString('en-IN')}/mo</span>
                      </p>

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>Owner: <span className="font-medium text-slate-800">{prop.ownerName}</span> ({prop.ownerPhone})</span>
                        <span>·</span>
                        <span>Colleges: {prop.nearestColleges?.[0]?.name || 'Pune Area'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Status */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                        prop.status === 'approved'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : prop.status === 'rejected'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {prop.status}
                    </span>

                    <button
                      onClick={() => onViewProperty(prop)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Inspect
                    </button>

                    <button
                      onClick={() => handleToggleFeature(prop.id)}
                      className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                        prop.featured ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-slate-50 text-slate-400'
                      }`}
                      title={prop.featured ? 'Featured on Homepage' : 'Make Featured'}
                    >
                      <Award className="w-4 h-4" />
                    </button>

                    {prop.status !== 'approved' && (
                      <button
                        onClick={() => handleApproveProperty(prop.id)}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                    )}

                    {prop.status !== 'rejected' && (
                      <button
                        onClick={() => handleRejectProperty(prop.id)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Reviews Moderation Queue */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 bg-white p-4 rounded-2xl border border-slate-200 text-xs">
            {(['pending', 'approved', 'rejected', 'all'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setReviewFilter(st)}
                className={`px-3 py-1.5 rounded-lg capitalize cursor-pointer font-medium ${
                  reviewFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {st === 'all' ? 'All Reviews' : `${st} Reviews`}
              </button>
            ))}
          </div>

          {filteredReviews.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
              No student reviews in this queue.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((rev) => (
                <div key={rev.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                        <span className="text-[11px] text-teal-700 font-medium">({rev.userCollege || 'Student'})</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs font-semibold text-slate-600">Property: {rev.propertyTitle}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-amber-600 font-bold mt-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span>Overall: {rev.ratings.overall}/5</span>
                        <span className="text-slate-400 font-normal ml-2">
                          (Cleanliness: {rev.ratings.cleanliness}, Food: {rev.ratings.foodQuality}, Safety: {rev.ratings.safety}, Value: {rev.ratings.valueForMoney})
                        </span>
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
                      {rev.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                    "{rev.comment}"
                  </p>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    {rev.status !== 'approved' && (
                      <button
                        onClick={() => handleApproveReview(rev.id)}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Approve &amp; Publish Review
                      </button>
                    )}
                    {rev.status !== 'rejected' && (
                      <button
                        onClick={() => handleRejectReview(rev.id)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Reject Inappropriate Review
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Users Directory */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 bg-white p-4 rounded-2xl border border-slate-200 text-xs">
            {(['all', 'student', 'owner'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setUserRoleFilter(r)}
                className={`px-3 py-1.5 rounded-lg capitalize cursor-pointer font-medium ${
                  userRoleFilter === r
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {r === 'all' ? 'All Registered Users' : `${r}s`}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs divide-y divide-slate-100">
            {filteredUsers.map((u) => (
              <div key={u.id} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{u.name}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded capitalize ${
                        u.role === 'admin'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : u.role === 'owner'
                          ? 'bg-teal-50 text-teal-700 border border-teal-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{u.email} · {u.mobile || 'No mobile'}</p>
                  {u.college && (
                    <p className="text-[11px] text-teal-700 font-medium">College: {u.college}</p>
                  )}
                </div>

                <div className="text-xs text-slate-400 tabular-nums">
                  Joined: {new Date(u.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
