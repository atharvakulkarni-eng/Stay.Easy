import React, { useState } from 'react';
import { Home, Compass, Utensils, BedDouble, Building2, Layers, Heart, User, LogOut, PlusCircle, ShieldCheck, Menu, X, Scale } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useCompare } from '../../context/CompareContext.tsx';
import { PropertyCategory } from '../../types/index.ts';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: (initialMode?: 'login' | 'register', defaultRole?: 'student' | 'owner') => void;
  onSelectCategory: (category: PropertyCategory | 'all') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAuth,
  onSelectCategory,
}) => {
  const { user, logout } = useAuth();
  const { compareList, openCompareModal } = useCompare();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleNavClick = (tabName: string) => {
    setActiveTab(tabName);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const handleCategoryClick = (category: PropertyCategory) => {
    onSelectCategory(category);
    setActiveTab('explore');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-8">
        
        {/* Zone 1: Single Brand Wordmark */}
        <button
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-left text-slate-900 group cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-teal-400 shadow-xs group-hover:bg-slate-800 transition-colors">
            <Home className="w-4 h-4" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900 leading-none block">
              Stay<span className="text-teal-600">Easy</span>
            </span>
            <span className="text-[10px] font-medium text-slate-400 block tracking-tight mt-0.5">
              Student Stays &amp; Mess
            </span>
          </div>
        </button>

        {/* Zone 2: 4-5 Concise Single-line Nav Links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            onClick={() => handleNavClick('home')}
            className={`whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'home' ? 'text-teal-600 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => {
              onSelectCategory('all');
              handleNavClick('explore');
            }}
            className={`whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'explore' ? 'text-teal-600 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Explore Stays
          </button>
          <button
            onClick={() => handleCategoryClick('mess')}
            className="whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors"
          >
            Mess
          </button>
          <button
            onClick={() => handleCategoryClick('pg')}
            className="whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors"
          >
            PG
          </button>
          <button
            onClick={() => handleCategoryClick('hostel')}
            className="whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors"
          >
            Hostels
          </button>
          <button
            onClick={() => handleCategoryClick('flat')}
            className="whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors"
          >
            Flats
          </button>
        </nav>

        {/* Zone 3: Primary Action & User Dropdown */}
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          {/* Compare shortcut */}
          {compareList.length > 0 && (
            <button
              onClick={openCompareModal}
              className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare ({compareList.length})</span>
            </button>
          )}

          {/* List Your Property CTA */}
          <button
            onClick={() => {
              if (!user) {
                onOpenAuth('register', 'owner');
              } else if (user.role === 'owner') {
                handleNavClick('owner-dashboard');
              } else if (user.role === 'admin') {
                handleNavClick('admin-dashboard');
              } else {
                handleNavClick('owner-dashboard');
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5 text-teal-600" />
            <span>List Your Property</span>
          </button>

          {/* User Profile or Login CTA */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white cursor-pointer transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden md:block">
                  <span className="text-xs font-medium text-slate-900 block truncate max-w-28">
                    {user.name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] text-slate-400 capitalize block leading-none">
                    {user.role}
                  </span>
                </div>
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>

                  {user.role === 'student' && (
                    <>
                      <button
                        onClick={() => handleNavClick('student-dashboard')}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>Student Dashboard</span>
                      </button>
                      <button
                        onClick={() => handleNavClick('saved')}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-500" />
                        <span>Saved Shortlist ({user.savedPropertyIds?.length || 0})</span>
                      </button>
                    </>
                  )}

                  {user.role === 'owner' && (
                    <button
                      onClick={() => handleNavClick('owner-dashboard')}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Building2 className="w-3.5 h-3.5 text-teal-600" />
                      <span>Owner Dashboard</span>
                    </button>
                  )}

                  {user.role === 'admin' && (
                    <button
                      onClick={() => handleNavClick('admin-dashboard')}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium text-indigo-700"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Admin Control Panel</span>
                    </button>
                  )}

                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth('login', 'student')}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors whitespace-nowrap"
              >
                Student Login
              </button>
              <button
                onClick={() => onOpenAuth('login', 'owner')}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              >
                Owner Portal
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          {compareList.length > 0 && (
            <button
              onClick={openCompareModal}
              className="p-2 text-teal-700 bg-teal-50 rounded-lg"
              title="Compare"
            >
              <Scale className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-100">
            <button
              onClick={() => handleNavClick('home')}
              className={`p-2.5 text-left text-sm rounded-lg flex items-center gap-2 ${
                activeTab === 'home' ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-700'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
            <button
              onClick={() => {
                onSelectCategory('all');
                handleNavClick('explore');
              }}
              className={`p-2.5 text-left text-sm rounded-lg flex items-center gap-2 ${
                activeTab === 'explore' ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-700'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Explore Stays</span>
            </button>
            <button
              onClick={() => handleCategoryClick('mess')}
              className="p-2.5 text-left text-sm rounded-lg flex items-center gap-2 text-slate-700 hover:bg-slate-50"
            >
              <Utensils className="w-4 h-4 text-amber-500" />
              <span>Mess Facilities</span>
            </button>
            <button
              onClick={() => handleCategoryClick('pg')}
              className="p-2.5 text-left text-sm rounded-lg flex items-center gap-2 text-slate-700 hover:bg-slate-50"
            >
              <BedDouble className="w-4 h-4 text-teal-500" />
              <span>PG Stays</span>
            </button>
            <button
              onClick={() => handleCategoryClick('hostel')}
              className="p-2.5 text-left text-sm rounded-lg flex items-center gap-2 text-slate-700 hover:bg-slate-50"
            >
              <Building2 className="w-4 h-4 text-blue-500" />
              <span>Hostels</span>
            </button>
            <button
              onClick={() => handleCategoryClick('flat')}
              className="p-2.5 text-left text-sm rounded-lg flex items-center gap-2 text-slate-700 hover:bg-slate-50"
            >
              <Layers className="w-4 h-4 text-emerald-500" />
              <span>Student Flats</span>
            </button>
          </div>

          {user ? (
            <div className="space-y-2 pt-2">
              <div className="px-3 py-2 bg-slate-50 rounded-lg">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500">{user.email} · {user.role}</p>
              </div>
              {user.role === 'student' && (
                <button
                  onClick={() => handleNavClick('student-dashboard')}
                  className="w-full text-left px-3 py-2 text-sm text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  Student Dashboard
                </button>
              )}
              {user.role === 'owner' && (
                <button
                  onClick={() => handleNavClick('owner-dashboard')}
                  className="w-full text-left px-3 py-2 text-sm text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  Owner Dashboard
                </button>
              )}
              {user.role === 'admin' && (
                <button
                  onClick={() => handleNavClick('admin-dashboard')}
                  className="w-full text-left px-3 py-2 text-sm text-indigo-700 font-medium rounded-lg hover:bg-indigo-50"
                >
                  Admin Control Panel
                </button>
              )}
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-rose-600 rounded-lg hover:bg-rose-50"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="w-full py-2.5 text-center text-sm font-medium text-slate-700 bg-slate-100 rounded-lg"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="w-full py-2.5 text-center text-sm font-medium text-white bg-slate-900 rounded-lg shadow-xs"
              >
                Register Free
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
