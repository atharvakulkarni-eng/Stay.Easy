import React from 'react';
import { Home, Shield, Phone, Mail, MapPin, CheckCircle2 } from 'lucide-react';
import { PropertyCategory } from '../../types/index.ts';

interface FooterProps {
  onSelectCategory: (category: PropertyCategory | 'all') => void;
  onSelectLocality: (locality: string) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onSelectLocality,
  onOpenAuth,
}) => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Col 1: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                <Home className="w-5 h-5" />
              </div>
              <span className="text-base font-bold tracking-tight text-white">
                Stay<span className="text-teal-400">Easy</span>
              </span>
            </div>
            
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Find Your Stay. Feel at Home. The unified student accommodation platform discovering, comparing, and reviewing verified Mess, PG, Hostel, and Flat stays near college campuses.
            </p>

            <div className="flex flex-col gap-2 pt-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Pune Student Hubs · Parandwadi · Tathawade · Ravet · Wakad</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                <span>support@stayeasy.in · verified@stayeasy.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                <span>+91 98220 11223 (Student Helpdesk 9 AM - 8 PM)</span>
              </div>
            </div>
          </div>

          {/* Col 2: Accommodations */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wide mb-4">Accommodation Types</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button
                  onClick={() => onSelectCategory('mess')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  Student Mess &amp; Dining
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('pg')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  Paying Guest (PG)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('hostel')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  Boys &amp; Girls Hostels
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('flat')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  Shared Student Flats
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('all')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  All Verified Stays
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Pune College Localities */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wide mb-4">Pune College Areas</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {['Tathawade (JSPM / Indira)', 'Ravet (PCCOER / DY Patil)', 'Wakad (Balaji / Colleges)', 'Parandwadi (Engineering)', 'Hinjewadi (IT & Colleges)', 'Talegaon Dabhade', 'Pimpri Chinchwad'].map((loc) => {
                const areaKey = loc.split(' ')[0];
                return (
                  <li key={loc}>
                    <button
                      onClick={() => onSelectLocality(areaKey)}
                      className="hover:text-teal-300 transition-colors cursor-pointer text-left"
                    >
                      {loc}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Col 4: Demo Credentials & Trust */}
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 space-y-3">
            <div className="flex items-center gap-2 text-teal-400 text-xs font-semibold">
              <Shield className="w-4 h-4" />
              <span>Demonstration Logins</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Test all full-stack flows with pre-seeded demonstration accounts:
            </p>
            <div className="space-y-2 text-[11px] font-mono text-slate-300">
              <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                <span className="text-slate-400 block font-sans text-[10px]">Administrator:</span>
                <code>admin@stayeasy.com</code> / <code>admin123</code>
              </div>
              <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                <span className="text-slate-400 block font-sans text-[10px]">Student:</span>
                <code>atharva.student@gmail.com</code> / <code>student123</code>
              </div>
              <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                <span className="text-slate-400 block font-sans text-[10px]">Property Owner:</span>
                <code>sharma.stays@gmail.com</code> / <code>owner123</code>
              </div>
            </div>
            <button
              onClick={() => onOpenAuth('login')}
              className="w-full mt-1 py-1.5 px-2 bg-teal-600 hover:bg-teal-500 text-white rounded text-xs font-semibold transition-colors cursor-pointer text-center"
            >
              Sign In Demo Account
            </button>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400" />
            <span>StayEasy · Student Accommodation &amp; Mess Finder · Pune College Project Review 2</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Verified Listings</span>
            <span>·</span>
            <span>Zero Brokerage</span>
            <span>·</span>
            <span>Moderated Reviews</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
