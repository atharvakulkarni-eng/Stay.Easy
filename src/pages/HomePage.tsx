import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Utensils,
  BedDouble,
  Building2,
  Layers,
  ShieldCheck,
  Star,
  Scale,
  PhoneCall,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Compass,
  GraduationCap,
  UserCheck,
} from 'lucide-react';
import { Property, PropertyCategory } from '../types/index.ts';
import { PropertyCard } from '../components/common/PropertyCard.tsx';

interface HomePageProps {
  featuredProperties: Property[];
  onViewProperty: (property: Property) => void;
  onExploreCategory: (category: PropertyCategory | 'all') => void;
  onSearch: (params: { locality?: string; category?: PropertyCategory | 'all'; minPrice?: number; maxPrice?: number; college?: string }) => void;
  onOpenAuthRequired?: (mode?: 'login' | 'register', role?: 'student' | 'owner') => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  featuredProperties,
  onViewProperty,
  onExploreCategory,
  onSearch,
  onOpenAuthRequired,
}) => {
  const [searchLocation, setSearchLocation] = useState('');
  const [searchCategory, setSearchCategory] = useState<PropertyCategory | 'all'>('all');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      locality: searchLocation.trim() || undefined,
      category: searchCategory,
      minPrice: minBudget ? Number(minBudget) : undefined,
      maxPrice: maxBudget ? Number(maxBudget) : undefined,
    });
  };

  const categories = [
    {
      id: 'mess' as PropertyCategory,
      title: 'Student Mess & Dining',
      tagline: 'Affordable, wholesome & hygienic food with unlimited chapati & rice',
      image: '/src/assets/images/indian_mess_thali_food_1796308226373.jpg',
      count: '15+ Verified Mess Services',
    },
    {
      id: 'pg' as PropertyCategory,
      title: 'Paying Guest (PG)',
      tagline: 'Comfortable furnished rooms with food, Wi-Fi & attached bath',
      image: '/src/assets/images/indian_pg_room_twin_1796308227497.jpg',
      count: '35+ Verified PGs',
    },
    {
      id: 'hostel' as PropertyCategory,
      title: 'College Hostels',
      tagline: 'Safe, student-friendly hostels with silent study rooms & library',
      image: '/src/assets/images/indian_hostel_room_dorm_1796308227544.jpg',
      count: '20+ Student Hostels',
    },
    {
      id: 'flat' as PropertyCategory,
      title: 'Shared Student Flats',
      tagline: 'Independent 1BHK, 2BHK & 3BHK flats in PCMC with zero brokerage',
      image: '/src/assets/images/indian_student_flat_pcmc_1796308227608.jpg',
      count: '18+ Gated Flats',
    },
  ];

  const collegeHubs = [
    { name: 'Indira College (ICEM / IIMP)', area: 'Tathawade / Wakad', distance: '0.3 - 1.2 km', count: 26 },
    { name: 'JSPM Imperial College', area: 'Tathawade', distance: '0.2 - 1.0 km', count: 28 },
    { name: 'PCCOER Ravet', area: 'Ravet, PCMC', distance: '0.2 - 1.5 km', count: 22 },
    { name: 'PCCOE Akurdi', area: 'Akurdi, PCMC', distance: '0.4 - 1.8 km', count: 20 },
    { name: 'Dr. D.Y. Patil Institute of Tech', area: 'Pimpri, PCMC', distance: '0.5 - 2.5 km', count: 18 },
    { name: 'Symbiosis Campus Hinjewadi', area: 'Hinjewadi Phase 1', distance: '0.8 - 2.5 km', count: 19 },
    { name: 'Dr. D.Y. Patil International Univ', area: 'Parandwadi', distance: '0.4 - 1.8 km', count: 14 },
    { name: 'Balaji University (BIMM)', area: 'Tathawade / Wakad', distance: '0.5 - 2.0 km', count: 16 },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      
      {/* Hero Section with Indian Student Accommodation Backdrop */}
      <section className="relative min-h-[600px] lg:min-h-[660px] flex items-center justify-center bg-slate-900 overflow-hidden text-white">
        <div className="absolute inset-0 z-0">
          <img
            src="/src/assets/images/indian_student_room_hero_1796308225489.jpg"
            alt="Authentic Indian Student Accommodation"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35 scale-102"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-slate-900/60" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center space-y-7">
          
          {/* Step 1 Sequence Notification Bar */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-950/80 border border-teal-700/80 text-xs text-teal-300 font-semibold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span>Step 1: Get Started — Login as Student or Property Owner</span>
            <button
              onClick={() => onOpenAuthRequired && onOpenAuthRequired('login')}
              className="ml-1 underline hover:text-white cursor-pointer"
            >
              Sign In &rarr;
            </button>
          </div>

          {/* Headline (Refined font scale, not overly huge) */}
          <div className="space-y-3 max-w-2xl mx-auto">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-snug text-balance">
              Find Your Perfect Student Stay.
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              Discover verified PGs, hostels, flats and mess facilities near <span className="text-teal-300 font-semibold">Indira College, JSPM, PCCOER, PCCOE &amp; PCMC</span>.
            </p>
          </div>

          {/* First Slide Direct Role-Login Selector */}
          <div className="max-w-2xl mx-auto bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/40 text-slate-900 shadow-xl text-left space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider block">
                  Step 1: Portal Access
                </span>
                <h3 className="text-sm font-bold text-slate-900">Sign In to Your Dedicated Portal:</h3>
              </div>
              <span className="text-[11px] text-teal-800 font-semibold bg-teal-50 px-2 py-0.5 rounded border border-teal-200 hidden sm:inline">
                Instant 1-Click Access
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenAuthRequired && onOpenAuthRequired('login', 'student')}
                className="p-3 bg-teal-50/80 hover:bg-teal-100/90 border border-teal-200 rounded-xl transition-all cursor-pointer flex items-center gap-3 text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 block group-hover:text-teal-700">
                    Student Login Portal
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Atharva · Indira / JSPM / PCCOER
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthRequired && onOpenAuthRequired('login', 'owner')}
                className="p-3 bg-slate-100/80 hover:bg-slate-200/90 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center gap-3 text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 block group-hover:text-teal-700">
                    Property Owner Portal
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Mr. Sharma · List &amp; Manage Stays
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="bg-white p-3 sm:p-4 rounded-2xl sm:rounded-3xl shadow-xl text-slate-900 max-w-4xl mx-auto border border-slate-100">
            <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
              
              {/* College or Locality */}
              <div className="lg:col-span-4 text-left px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-slate-100">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  College or PCMC Area
                </label>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                  <input
                    type="text"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder="Indira, JSPM, Ravet, PCMC..."
                    className="w-full text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Type */}
              <div className="lg:col-span-3 text-left px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-slate-100">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  Stay Type
                </label>
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value as PropertyCategory | 'all')}
                  className="w-full text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden bg-transparent cursor-pointer"
                >
                  <option value="all">All Stays &amp; Mess</option>
                  <option value="pg">Paying Guest (PG)</option>
                  <option value="hostel">Hostels</option>
                  <option value="mess">Mess &amp; Dining</option>
                  <option value="flat">Shared Flats</option>
                </select>
              </div>

              {/* Budget */}
              <div className="lg:col-span-3 text-left px-3 py-1.5">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  Max Budget (₹/mo)
                </label>
                <input
                  type="number"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  placeholder="e.g. 8500"
                  className="w-full text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
                />
              </div>

              {/* Search CTA */}
              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs sm:text-sm transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </div>
            </form>
          </div>

          {/* Role Access Buttons Bar */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onOpenAuthRequired && onOpenAuthRequired('login', 'student')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-xs border border-white/20 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-teal-400" />
              <span>Login as Student</span>
            </button>

            <button
              onClick={() => onOpenAuthRequired && onOpenAuthRequired('login', 'owner')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-xs border border-white/20 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-teal-400" />
              <span>Login as Property Owner</span>
            </button>
          </div>

        </div>
      </section>

      {/* Featured Categories Grid (Authentic Indian accommodation imagery) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Explore by Accommodation Type
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Real Indian PG bedrooms, hostels, hygienic mess facilities, and shared flats
            </p>
          </div>

          <button
            onClick={() => onExploreCategory('all')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => onExploreCategory(cat.id)}
              className="group relative bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-600 transition-colors mb-1">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-3">
                    {cat.tagline}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-teal-800">{cat.count}</span>
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Accommodations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Verified Indian Stays</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Featured Stays Near Indira, JSPM &amp; PCMC
            </h2>
          </div>

          <button
            onClick={() => onExploreCategory('all')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
          >
            <span>Browse All Stays</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProperties.slice(0, 6).map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              onViewDetails={onViewProperty}
              onOpenAuthRequired={onOpenAuthRequired}
            />
          ))}
        </div>
      </section>

      {/* Pune & PCMC College Clusters */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-bold text-teal-800 uppercase tracking-wider block mb-1">
              Campus Neighborhoods in Pune &amp; PCMC
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Find Accommodations By Your College
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Accommodations within walking or cycling distance of Indira College, JSPM, PCCOER, PCCOE, and surrounding PCMC institutes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {collegeHubs.map((hub) => (
              <div
                key={hub.name}
                onClick={() => onSearch({ college: hub.name.split(' ')[0] })}
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-600 transition-colors">
                    {hub.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {hub.area}
                  </p>
                  <p className="text-[11px] text-teal-700 font-medium mt-0.5">
                    Walk: {hub.distance}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{hub.count}+ Stays</span>
                  <span className="text-xs font-bold text-teal-700 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>View Stays</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose StayEasy */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Why Students &amp; Parents Choose StayEasy
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Built by students, for students. We solve the real challenges of college accommodation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">100% Verified Indian Stays</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every property photograph, room amenity, and curfew rule is physically verified before publication. No deceptive photos or unexpected surprises.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Star className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Genuine Moderated Peer Reviews</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Read transparent feedback covering cleanliness, food quality, safety, and Wi-Fi submitted by students who genuinely lived there.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <Scale className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Side-by-Side Comparison</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Compare up to three accommodations at once. Compare monthly rents, security deposits, distance to your college, and meal plans side by side.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works: Sequence 1 -> 2 -> 3 */}
      <section className="bg-slate-900 text-white py-16 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 sm:px-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest block mb-1">
            Sequence &amp; User Flow
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            How StayEasy Works Step by Step
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 text-center">
          {[
            { step: '01', title: 'Choose Role & Login', desc: 'Select Student or Owner portal with dedicated tools.' },
            { step: '02', title: 'Pick Your College', desc: 'Filter by Indira, JSPM, PCCOER, PCCOE, or nearby PCMC.' },
            { step: '03', title: 'Compare Options', desc: 'Inspect room cots, food details, Wi-Fi speed & peer ratings.' },
            { step: '04', title: 'Contact Owner Directly', desc: 'Call or WhatsApp verified landlords with zero brokerage.' },
            { step: '05', title: 'Feel at Home', desc: 'Move in comfortably for your academic college year.' },
          ].map((item) => (
            <div key={item.step} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
              <span className="text-xl font-extrabold text-teal-400 font-mono block">{item.step}</span>
              <h4 className="text-sm font-bold text-white">{item.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
