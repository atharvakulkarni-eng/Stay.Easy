import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { CompareProvider } from './context/CompareContext.tsx';
import { Navbar } from './components/layout/Navbar.tsx';
import { Footer } from './components/layout/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExplorePage } from './pages/ExplorePage.tsx';
import { StudentDashboard } from './components/dashboard/StudentDashboard.tsx';
import { OwnerDashboard } from './components/dashboard/OwnerDashboard.tsx';
import { AdminDashboard } from './components/dashboard/AdminDashboard.tsx';
import { AuthModal } from './components/common/AuthModal.tsx';
import { PropertyDetailModal } from './components/property/PropertyDetailModal.tsx';
import { CompareModal } from './components/common/CompareModal.tsx';
import { api } from './services/api.ts';
import { Property, PropertyCategory } from './types/index.ts';

function MainLayout() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<PropertyCategory | 'all'>('all');
  const [selectedLocality, setSelectedLocality] = useState<string>('all');
  const [selectedCollege, setSelectedCollege] = useState<string>('all');

  // Featured properties for homepage
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authDefaultRole, setAuthDefaultRole] = useState<'student' | 'owner' | 'admin'>('student');

  const [detailProperty, setDetailProperty] = useState<Property | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);

  // Load initial approved properties
  useEffect(() => {
    api
      .getProperties()
      .then((res) => {
        setFeaturedProperties(res.properties);
      })
      .catch((err) => console.error('Failed to load initial properties:', err));
  }, []);

  const handleOpenAuth = (mode: 'login' | 'register' = 'login', role: 'student' | 'owner' | 'admin' = 'student') => {
    setAuthMode(mode);
    setAuthDefaultRole(role);
    setAuthModalOpen(true);
  };

  const handleViewProperty = (property: Property) => {
    setDetailProperty(property);
    setDetailModalOpen(true);
  };

  const handleSelectCategory = (category: PropertyCategory | 'all') => {
    setSelectedCategory(category);
    setActiveTab('explore');
  };

  const handleSelectLocality = (locality: string) => {
    setSelectedLocality(locality);
    setActiveTab('explore');
  };

  const handleHeroSearch = (params: {
    locality?: string;
    category?: PropertyCategory | 'all';
    minPrice?: number;
    maxPrice?: number;
    college?: string;
  }) => {
    if (params.category) setSelectedCategory(params.category);
    if (params.locality) setSelectedLocality(params.locality);
    if (params.college) setSelectedCollege(params.college);
    setActiveTab('explore');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      
      {/* Universal Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={handleOpenAuth}
        onSelectCategory={handleSelectCategory}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomePage
            featuredProperties={featuredProperties}
            onViewProperty={handleViewProperty}
            onExploreCategory={handleSelectCategory}
            onSearch={handleHeroSearch}
            onOpenAuthRequired={(mode, role) => handleOpenAuth(mode || 'login', role || 'student')}
          />
        )}

        {activeTab === 'explore' && (
          <ExplorePage
            initialCategory={selectedCategory}
            initialLocality={selectedLocality}
            initialCollege={selectedCollege}
            onViewProperty={handleViewProperty}
            onOpenAuthRequired={() => handleOpenAuth('login', 'student')}
          />
        )}

        {activeTab === 'student-dashboard' && (
          <StudentDashboard
            onViewProperty={handleViewProperty}
            onExploreStays={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'saved' && (
          <StudentDashboard
            onViewProperty={handleViewProperty}
            onExploreStays={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'owner-dashboard' && (
          <OwnerDashboard onViewProperty={handleViewProperty} />
        )}

        {activeTab === 'admin-dashboard' && (
          <AdminDashboard onViewProperty={handleViewProperty} />
        )}
      </main>

      {/* Global Footer */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onSelectLocality={handleSelectLocality}
        onOpenAuth={() => handleOpenAuth('login')}
      />

      {/* Global Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        defaultRole={authDefaultRole}
      />

      <PropertyDetailModal
        property={detailProperty}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        onSelectSimilarProperty={handleViewProperty}
        onOpenAuthRequired={() => handleOpenAuth('login')}
      />

      <CompareModal onViewProperty={handleViewProperty} />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CompareProvider>
        <MainLayout />
      </CompareProvider>
    </AuthProvider>
  );
}
