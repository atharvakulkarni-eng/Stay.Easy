import React, { useState } from 'react';
import {
  X,
  Eye,
  EyeOff,
  Check,
  Sparkles,
  Building2,
  GraduationCap,
  AlertCircle,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  defaultRole?: 'student' | 'owner' | 'admin';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  defaultRole = 'student',
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'student' | 'owner' | 'admin'>(defaultRole);

  // Form fields
  const [email, setEmail] = useState(
    defaultRole === 'owner'
      ? 'sharma.stays@gmail.com'
      : defaultRole === 'admin'
      ? 'admin@stayeasy.com'
      : 'atharva.student@gmail.com'
  );
  const [password, setPassword] = useState(
    defaultRole === 'owner' ? 'owner123' : defaultRole === 'admin' ? 'admin123' : 'student123'
  );
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [college, setCollege] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRoleSelect = (selectedRole: 'student' | 'owner' | 'admin') => {
    setRole(selectedRole);
    setErrorMessage(null);
    setSuccessMessage(null);

    // Auto-update demo email & password corresponding to role for easy 1-click test
    if (selectedRole === 'student') {
      setEmail('atharva.student@gmail.com');
      setPassword('student123');
    } else if (selectedRole === 'owner') {
      setEmail('sharma.stays@gmail.com');
      setPassword('owner123');
    } else {
      setEmail('admin@stayeasy.com');
      setPassword('admin123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (mode === 'register') {
      if (!name.trim() || !email.trim() || !password || !mobile.trim()) {
        setErrorMessage('Please fill in all mandatory registration fields.');
        return;
      }
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return;
      }

      setLoading(true);
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password,
        role: role === 'owner' ? 'owner' : 'student',
        college: role === 'student' ? college.trim() : undefined,
      });
      setLoading(false);

      if (res.success) {
        setSuccessMessage(`Registration successful! Welcome to StayEasy.`);
        setTimeout(() => {
          onClose();
        }, 700);
      } else {
        setErrorMessage(res.message);
      }
    } else {
      // Login mode
      if (!email.trim() || !password) {
        setErrorMessage('Please enter both email and password.');
        return;
      }

      setLoading(true);
      const res = await login(email.trim(), password);
      setLoading(false);

      if (res.success) {
        setSuccessMessage(`Signed in as ${role === 'admin' ? 'Administrator' : role === 'owner' ? 'Property Owner' : 'Student'}!`);
        setTimeout(() => {
          onClose();
        }, 600);
      } else {
        setErrorMessage(res.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row my-6 border border-slate-200">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Side: Authentic Indian Student Accommodation Visual Banner */}
        <div className="hidden md:flex md:w-5/12 relative flex-col justify-between p-8 text-white bg-slate-900 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src="/src/assets/images/indian_student_room_hero_1796308225489.jpg"
              alt="Pune Student Room"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-40 scale-102"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/85 to-slate-900/60" />
          </div>

          <div className="relative z-10">
            <span className="text-2xl font-extrabold tracking-tight">
              Stay<span className="text-teal-400">Easy</span>
            </span>
            <p className="text-xs text-teal-200/80 mt-1">Find Your Stay. Feel at Home.</p>
          </div>

          {/* Stepper info */}
          <div className="relative z-10 space-y-4 my-auto py-6">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
                Sequence &amp; User Flow
              </span>
              <h3 className="text-lg font-bold leading-snug">
                Step 1: Choose Role &amp; Login
              </h3>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <p className="font-semibold text-white">Login as Student or Owner</p>
                  <p className="text-[11px] text-slate-400">Personalized dashboards tailored to your exact needs</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <p className="font-semibold text-white">Explore by College (Indira, JSPM, PCMC)</p>
                  <p className="text-[11px] text-slate-400">Check walking distance, mess food menus &amp; reviews</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <p className="font-semibold text-white">Direct Owner Call / WhatsApp</p>
                  <p className="text-[11px] text-slate-400">Zero brokerage &amp; genuine student community</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Demo Pill Helper */}
          <div className="relative z-10 pt-4 border-t border-white/10 text-[11px]">
            <p className="text-teal-300 font-semibold mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Pre-configured Demo Credentials:
            </p>
            <p className="text-slate-400 text-[10px]">
              Select a portal on the right to pre-fill Student, Owner, or Admin details.
            </p>
          </div>
        </div>

        {/* Right Side: Role Selector & Login Form */}
        <div className="w-full md:w-7/12 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            
            {/* Header with Mode Toggle */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {mode === 'login' ? 'Portal Sign In' : 'Create Account'}
                </h2>
                <p className="text-xs text-slate-500">
                  {mode === 'login'
                    ? 'Step 1: Select your role below and sign in'
                    : 'Step 1: Select your account type and register'}
                </p>
              </div>

              <div className="flex bg-slate-100 p-1 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMessage(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    mode === 'login' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMessage(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    mode === 'register' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            {/* Crucial Role Selection: Student vs Owner vs Admin */}
            <div className="mb-5">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                1. Are you logging in as a:
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {/* Student Option */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect('student')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    role === 'student'
                      ? 'border-teal-600 bg-teal-50/70 text-slate-900 ring-2 ring-teal-600/30 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <GraduationCap className={`w-5 h-5 ${role === 'student' ? 'text-teal-600' : 'text-slate-400'}`} />
                    {role === 'student' && <span className="text-[10px] font-bold text-teal-700">ACTIVE</span>}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Student</p>
                    <p className="text-[10px] text-slate-500">Find Mess, PG, Flat</p>
                  </div>
                </button>

                {/* Property Owner Option */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect('owner')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    role === 'owner'
                      ? 'border-teal-600 bg-teal-50/70 text-slate-900 ring-2 ring-teal-600/30 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Building2 className={`w-5 h-5 ${role === 'owner' ? 'text-teal-600' : 'text-slate-400'}`} />
                    {role === 'owner' && <span className="text-[10px] font-bold text-teal-700">ACTIVE</span>}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Property Owner</p>
                    <p className="text-[10px] text-slate-500">List stays &amp; manage</p>
                  </div>
                </button>

                {/* Admin Option */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect('admin')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between col-span-2 sm:col-span-1 ${
                    role === 'admin'
                      ? 'border-indigo-600 bg-indigo-50/70 text-slate-900 ring-2 ring-indigo-600/30 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Shield className={`w-5 h-5 ${role === 'admin' ? 'text-indigo-600' : 'text-slate-400'}`} />
                    {role === 'admin' && <span className="text-[10px] font-bold text-indigo-700">ACTIVE</span>}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Administrator</p>
                    <p className="text-[10px] text-slate-500">Approve &amp; Moderate</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Error or Success notification */}
            {errorMessage && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}
            {successMessage && (
              <div className="mb-4 p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0 text-teal-600" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Atharva Kulkarni"
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 94235 67890"
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                      />
                    </div>
                  </div>

                  {role === 'student' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Select College / University (Indira, JSPM, PCMC) *
                      </label>
                      <input
                        type="text"
                        required
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="e.g. Indira College Wakad, JSPM Tathawade, PCCOER"
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                      />
                    </div>
                  )}
                </>
              )}

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-700">Password *</label>
                  {mode === 'login' && (
                    <span className="text-[10px] text-teal-700 font-medium">
                      Demo password: <code>{role === 'owner' ? 'owner123' : role === 'admin' ? 'admin123' : 'student123'}</code>
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 pr-10 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50 mt-1 flex items-center justify-center gap-2"
              >
                <span>
                  {loading
                    ? 'Authenticating...'
                    : mode === 'login'
                    ? `Sign In to ${role === 'admin' ? 'Admin Panel' : role === 'owner' ? 'Owner Portal' : 'Student Portal'}`
                    : `Register as ${role === 'owner' ? 'Property Owner' : 'Student'}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
              </button>
            </form>
          </div>

          {/* Quick Notice footer */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>StayEasy Pune &amp; PCMC Student Network</span>
            <span className="font-medium text-teal-700">100% Verified Listings</span>
          </div>
        </div>

      </div>
    </div>
  );
};
