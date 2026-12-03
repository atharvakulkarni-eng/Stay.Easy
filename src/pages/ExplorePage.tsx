import React, { useState, useEffect } from 'react';
import {
  Filter,
  Search,
  Grid,
  Map as MapIcon,
  X,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Star,
  MapPin,
  Utensils,
  BedDouble,
  Building2,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { Property, PropertyCategory, GenderPreference, PropertyFilterParams } from '../types/index.ts';
import { api } from '../services/api.ts';
import { PropertyCard } from '../components/common/PropertyCard.tsx';
import { InteractiveMap } from '../components/common/InteractiveMap.tsx';

interface ExplorePageProps {
  initialCategory?: PropertyCategory | 'all';
  initialLocality?: string;
  initialCollege?: string;
  onViewProperty: (property: Property) => void;
  onOpenAuthRequired?: () => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  initialCategory = 'all',
  initialLocality = 'all',
  initialCollege = 'all',
  onViewProperty,
  onOpenAuthRequired,
}) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [category, setCategory] = useState<PropertyCategory | 'all'>(initialCategory);
  const [locality, setLocality] = useState<string>(initialLocality);
  const [college, setCollege] = useState<string>(initialCollege);
  const [genderPreference, setGenderPreference] = useState<GenderPreference | 'any'>('any');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minRating, setMinRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [foodIncluded, setFoodIncluded] = useState<'all' | 'included' | 'not_included'>('all');
  const [attachedBathroomOnly, setAttachedBathroomOnly] = useState<boolean>(false);
  const [rentFrequency, setRentFrequency] = useState<'all' | 'month' | 'year'>('all');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | undefined>(undefined);
  const [sortBy, setSortBy] = useState<'rating_desc' | 'price_asc' | 'price_desc' | 'newest'>('rating_desc');

  // View mode
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Prominent Pune & PCMC Colleges list
  const pcmcColleges = [
    { id: 'all', label: 'All PCMC & Pune Colleges', shortName: 'All Colleges' },
    { id: 'Indira', label: 'Indira College of Engineering & Mgmt (Parandwadi/Tathawade)', shortName: 'Indira College' },
    { id: 'Parandwadi', label: 'Parandwadi Engineering Campuses', shortName: 'Parandwadi Hub' },
    { id: 'JSPM', label: 'JSPM Imperial College of Engg (Tathawade)', shortName: 'JSPM Tathawade' },
    { id: 'PCCOER', label: 'PCCOER (Pimpri Chinchwad College of Engg & Res, Ravet)', shortName: 'PCCOER Ravet' },
    { id: 'PCCOE', label: 'PCCOE (Pimpri Chinchwad College of Engg, Akurdi PCMC)', shortName: 'PCCOE Akurdi' },
    { id: 'DY Patil', label: 'Dr. D.Y. Patil Institute of Tech (Pimpri & Akurdi)', shortName: 'D.Y. Patil PCMC' },
    { id: 'Symbiosis', label: 'Symbiosis Infotech Campus (SCIT/SCMHRD Hinjewadi)', shortName: 'Symbiosis Hinjewadi' },
    { id: 'Balaji', label: 'Balaji University (BIMM Tathawade/Wakad)', shortName: 'Balaji University' },
    { id: 'Nutan', label: 'NMIET & MIMER Medical College (Talegaon)', shortName: 'Nutan / MIMER' },
  ];

  // Sync props when user navigates
  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialLocality) setLocality(initialLocality);
  }, [initialLocality]);

  useEffect(() => {
    if (initialCollege) setCollege(initialCollege);
  }, [initialCollege]);

  // Load properties based on active filters
  const loadProperties = async () => {
    setLoading(true);
    try {
      const params: PropertyFilterParams = {
        category,
        locality: locality !== 'all' ? locality : undefined,
        college: college !== 'all' ? college : undefined,
        genderPreference: genderPreference !== 'any' ? genderPreference : undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        minRating: minRating > 0 ? minRating : undefined,
        search: searchQuery.trim() || undefined,
        amenities: selectedAmenities.length > 0 ? selectedAmenities : undefined,
        foodIncluded: foodIncluded !== 'all' ? foodIncluded : undefined,
        attachedBathroom: attachedBathroomOnly ? true : undefined,
        rentFrequency: rentFrequency !== 'all' ? rentFrequency : undefined,
        maxDistanceKm: maxDistanceKm || undefined,
        sortBy,
      };

      const res = await api.getProperties(params);
      setProperties(res.properties);
    } catch (err) {
      console.error('Failed to load explore properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, [category, locality, college, genderPreference, minPrice, maxPrice, minRating, searchQuery, selectedAmenities, foodIncluded, attachedBathroomOnly, rentFrequency, maxDistanceKm, sortBy]);

  const resetFilters = () => {
    setCategory('all');
    setLocality('all');
    setCollege('all');
    setGenderPreference('any');
    setMinPrice('');
    setMaxPrice('');
    setMinRating(0);
    setSearchQuery('');
    setSelectedAmenities([]);
    setFoodIncluded('all');
    setAttachedBathroomOnly(false);
    setRentFrequency('all');
    setMaxDistanceKm(undefined);
    setSortBy('rating_desc');
  };

  const handleToggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const amenityOptions = [
    'Wi-Fi',
    '3 Times Food Included',
    'Attached Washroom',
    'Air Conditioner (AC)',
    'Hot Water Geyser',
    'CCTV Security 24/7',
    'Power Backup',
    'Laundry Service',
    'Two-Wheeler Parking',
    'Study Desk & Chair',
  ];

  const localityOptions = [
    { value: 'all', label: 'All Localities in Pune & PCMC' },
    { value: 'Tathawade', label: 'Tathawade (near JSPM & Indira)' },
    { value: 'Ravet', label: 'Ravet (near PCCOER & DY Patil)' },
    { value: 'Wakad', label: 'Wakad (near Indira & Balaji)' },
    { value: 'Pimpri', label: 'Pimpri & Akurdi (near PCCOE & DY Patil)' },
    { value: 'Parandwadi', label: 'Parandwadi (near Engineering colleges)' },
    { value: 'Hinjewadi', label: 'Hinjewadi (near Symbiosis & Tech)' },
    { value: 'Talegaon', label: 'Talegaon Dabhade (near MIMER)' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Controls Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Explore Stays Near Your College
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Verified Mess, PG, Hostel &amp; Flats in <span className="font-bold text-slate-800">Indira College, JSPM, PCCOER, PCCOE &amp; PCMC</span>
          </p>
        </div>

        {/* View Switcher & Sort */}
        <div className="flex items-center gap-3">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          {/* Grid vs Map Toggle */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid className="w-4 h-4" />
              <span className="hidden sm:inline">Grid View</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-1.5 sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'map' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Campus Map</span>
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-teal-600 cursor-pointer shadow-2xs"
            >
              <option value="rating_desc">Highest Student Rating</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Recently Listed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Prominent Quick College Selector for Indira, JSPM, PCCOER, PCCOE & PCMC */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <GraduationCap className="w-4 h-4 text-teal-600" />
            <span>Select Your College (Instant Distance &amp; Walk Filter):</span>
          </div>
          {college !== 'all' && (
            <button
              onClick={() => setCollege('all')}
              className="text-[11px] text-teal-700 hover:underline font-semibold cursor-pointer"
            >
              Show All Colleges
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-medium">
          {pcmcColleges.map((col) => {
            const isSelected = college === col.id || (col.id !== 'all' && college.includes(col.id));
            return (
              <button
                key={col.id}
                onClick={() => setCollege(col.id)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-teal-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{col.shortName}</span>
                {isSelected && <Check className="w-3 h-3 text-white" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Tabs Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
        {[
          { id: 'all', label: 'All Accommodations', icon: Layers },
          { id: 'mess', label: 'Mess & Food Service', icon: Utensils },
          { id: 'pg', label: 'Paying Guest (PG)', icon: BedDouble },
          { id: 'hostel', label: 'College Hostels', icon: Building2 },
          { id: 'flat', label: 'Shared Flats', icon: Layers },
        ].map((item) => {
          const IconComponent = item.icon;
          const isSelected = category === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCategory(item.id as PropertyCategory | 'all')}
              className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-teal-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Layout: Filters Sidebar + Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6 sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-teal-600" />
              <span>Filter Stays</span>
            </h3>

            <button
              onClick={resetFilters}
              className="text-xs text-slate-400 hover:text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Search keyword */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Keyword or College Landmark
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Indira, JSPM, PCCOER, AC, Wi-Fi..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
              />
            </div>
          </div>

          {/* College Filter Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-teal-600" />
              <span>Target College</span>
            </label>
            <select
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 bg-white cursor-pointer"
            >
              {pcmcColleges.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Locality Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              <span>Pune / PCMC Locality</span>
            </label>
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 bg-white cursor-pointer"
            >
              {localityOptions.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Budget Range */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Monthly Budget (₹)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
              />
            </div>
          </div>

          {/* Gender Preference */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Gender Restriction
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {(['any', 'boys', 'girls'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderPreference(g)}
                  className={`py-1.5 px-2 rounded-lg capitalize cursor-pointer font-medium text-center transition-colors ${
                    genderPreference === g
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {g === 'any' ? 'All' : g}
                </button>
              ))}
            </div>
          </div>

          {/* Distance From College */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              <span>Distance to College</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {[
                { label: 'Any Distance', val: undefined },
                { label: 'Within 500m', val: 0.5 },
                { label: 'Within 1 km', val: 1.0 },
                { label: 'Within 3 km', val: 3.0 },
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setMaxDistanceKm(d.val)}
                  className={`py-1.5 px-2 rounded-lg font-medium text-center transition-colors cursor-pointer ${
                    maxDistanceKm === d.val
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Food / Mess Availability */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <Utensils className="w-3.5 h-3.5 text-teal-600" />
              <span>Food / Mess</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {[
                { label: 'All', val: 'all' as const },
                { label: 'Included', val: 'included' as const },
                { label: 'Not Incl.', val: 'not_included' as const },
              ].map((f) => (
                <button
                  key={f.val}
                  type="button"
                  onClick={() => setFoodIncluded(f.val)}
                  className={`py-1.5 px-1.5 rounded-lg font-medium text-center transition-colors cursor-pointer text-[11px] ${
                    foodIncluded === f.val
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Attached Bathroom Filter */}
          <div>
            <button
              type="button"
              onClick={() => setAttachedBathroomOnly(!attachedBathroomOnly)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 p-2 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors border border-slate-200/60"
            >
              <span>Attached Bathroom Only</span>
              <div
                className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 ${
                  attachedBathroomOnly ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300 bg-white'
                }`}
              >
                {attachedBathroomOnly && <Check className="w-3 h-3" />}
              </div>
            </button>
          </div>

          {/* Rent Frequency */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Billing Frequency
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {[
                { label: 'All', val: 'all' as const },
                { label: 'Monthly', val: 'month' as const },
                { label: 'Yearly', val: 'year' as const },
              ].map((rf) => (
                <button
                  key={rf.val}
                  type="button"
                  onClick={() => setRentFrequency(rf.val)}
                  className={`py-1.5 px-2 rounded-lg font-medium text-center transition-colors cursor-pointer ${
                    rentFrequency === rf.val
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {rf.label}
                </button>
              ))}
            </div>
          </div>

          {/* Minimum Rating */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Minimum Rating
            </label>
            <div className="flex items-center gap-1.5 text-xs">
              {[0, 4, 4.5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setMinRating(r)}
                  className={`flex-1 py-1 px-2 rounded-lg font-medium text-center transition-colors cursor-pointer ${
                    minRating === r
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {r === 0 ? 'Any' : `${r}★+`}
                </button>
              ))}
            </div>
          </div>

          {/* Amenities Checklist */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Key Facilities
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {amenityOptions.map((amenity) => {
                const checked = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => handleToggleAmenity(amenity)}
                    className="w-full flex items-center justify-between text-xs py-1 px-2 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{amenity}</span>
                    <div
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 ${
                        checked ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Content View: Grid or Map */}
        <main className="lg:col-span-3">
          {viewMode === 'map' ? (
            <div className="space-y-6">
              <InteractiveMap
                properties={properties}
                onSelectProperty={onViewProperty}
                activeLocality={locality !== 'all' ? locality : undefined}
                onSelectLocality={(loc) => setLocality(loc)}
              />

              {/* Quick list under map */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {properties.slice(0, 4).map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    onViewDetails={onViewProperty}
                    onOpenAuthRequired={onOpenAuthRequired}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div>
              {loading ? (
                <div className="p-16 text-center text-slate-400">
                  <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-xs font-medium">Finding verified stays near Indira, JSPM &amp; PCMC...</p>
                </div>
              ) : properties.length === 0 ? (
                <div className="p-16 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
                  <Layers className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="text-base font-bold text-slate-800">No accommodations matched your criteria</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Try selecting "All Colleges" or loosening budget filters to see more accommodations in nearby PCMC areas.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="mt-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((prop) => (
                    <PropertyCard
                      key={prop.id}
                      property={prop}
                      onViewDetails={onViewProperty}
                      onOpenAuthRequired={onOpenAuthRequired}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

      </div>

      {/* Mobile Drawer Filter Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm lg:hidden">
          <div className="w-full bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Filters</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick College filter in mobile */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target College</label>
              <select
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                {pcmcColleges.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Locality in mobile */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pune &amp; PCMC Locality</label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                {localityOptions.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Food Filter Mobile */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Food / Mess</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {[
                  { label: 'All', val: 'all' as const },
                  { label: 'Included', val: 'included' as const },
                  { label: 'Not Incl.', val: 'not_included' as const },
                ].map((f) => (
                  <button
                    key={f.val}
                    type="button"
                    onClick={() => setFoodIncluded(f.val)}
                    className={`py-1.5 px-1 rounded-lg font-medium text-center text-xs ${
                      foodIncluded === f.val ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Attached Bathroom Mobile */}
            <div>
              <button
                type="button"
                onClick={() => setAttachedBathroomOnly(!attachedBathroomOnly)}
                className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 p-2.5 bg-slate-50 rounded-lg border border-slate-200"
              >
                <span>Attached Bathroom Only</span>
                <div
                  className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 ${
                    attachedBathroomOnly ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300 bg-white'
                  }`}
                >
                  {attachedBathroomOnly && <Check className="w-3 h-3" />}
                </div>
              </button>
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-bold"
            >
              Apply Filters ({properties.length} Results)
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
