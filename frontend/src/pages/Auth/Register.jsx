import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getAuthMeta } from '../../services/authService';
import {
  User,
  Mail,
  Lock,
  Phone,
  Building2,
  MapPin,
  Clock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Loader2
} from 'lucide-react';
import CorporateBrandPanel, { CorporateShieldLogo } from './CorporateBrandPanel';
import './auth-theme.css';

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

const Register = () => {
  const [role, setRole] = useState('EMPLOYEE'); // 'EMPLOYEE', 'HR', or 'ADMIN'
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [shiftId, setShiftId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [meta, setMeta] = useState({ departments: [], branches: [], shifts: [] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { register, loginWithGoogle } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const res = await getAuthMeta();
        if (res?.data) {
          setMeta(res.data);
          if (res.data.departments?.length > 0) setDepartmentId(String(res.data.departments[0].id));
          if (res.data.branches?.length > 0) setBranchId(String(res.data.branches[0].id));
          if (res.data.shifts?.length > 0) setShiftId(String(res.data.shifts[0].id));
        }
      } catch (err) {
        console.error('Failed to load registration metadata:', err);
      }
    };
    fetchMeta();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!agreeTerms) {
      setError('Please accept the Terms & Conditions and Privacy Policy to proceed.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`,
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim(),
        role: role === 'ADMIN' ? 'admin' : (role === 'HR' ? 'hr_admin' : 'employee'),
        department_id: departmentId ? parseInt(departmentId, 10) : undefined,
        branch_id: branchId ? parseInt(branchId, 10) : undefined,
        shift_id: shiftId ? parseInt(shiftId, 10) : undefined
      };

      const user = await register(payload);
      if (role === 'ADMIN' || role === 'HR' || user?.role?.includes('admin')) {
        navigate('/admin/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const mockGoogleProfile = {
        email: email ? email.trim().toLowerCase() : `user_${Date.now().toString().slice(-4)}@gmail.com`,
        name: firstName && lastName ? `${firstName} ${lastName}` : (role === 'ADMIN' ? 'Admin User' : (role === 'HR' ? 'HR Manager' : 'Google Member')),
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(firstName || 'G')}&background=00B8B0&color=041421`,
        googleId: `goog_${Date.now()}`,
        role: role === 'ADMIN' ? 'admin' : (role === 'HR' ? 'hr_admin' : 'employee')
      };

      const user = await loginWithGoogle(mockGoogleProfile);
      if (role === 'ADMIN' || role === 'HR' || user?.role?.includes('admin')) {
        navigate('/admin/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Google signup failed. Please try standard registration.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="corporate-auth-root min-h-screen w-full flex items-center justify-center p-3 sm:p-6 lg:p-8 relative overflow-hidden bg-[#061B2C] py-6 sm:py-10">
      {/* Background Decorative Gradient Orbs */}
      <div className="absolute top-1/6 left-1/5 w-[500px] h-[500px] bg-[#00B8B0]/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-1/6 right-1/5 w-[550px] h-[550px] bg-[#19D8E5]/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-5xl bg-[#082B40] rounded-3xl shadow-2xl border border-[#24566B]/80 overflow-hidden grid grid-cols-1 md:grid-cols-12 relative z-10 corporate-slide-up my-auto">
        {/* Left Section: Option 6 Corporate Architectural Skyscraper & Branding Panel */}
        <div className="md:col-span-5 flex flex-col">
          <CorporateBrandPanel isRegister={true} />
        </div>

        {/* Right Section: Option 6 Clean Corporate Registration Form Card */}
        <div className="md:col-span-7 p-5 sm:p-7 lg:p-8 flex flex-col justify-start bg-[#082B40] max-h-[92vh] overflow-y-auto">
          {/* Card Top Branding (visible on small screens / mobile) */}
          <div className="md:hidden mb-4 flex justify-center pb-3 border-b border-[#24566B]/50">
            <CorporateShieldLogo size="md" />
          </div>

          {/* Form Header */}
          <div className="mb-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-tight">
              Create Account
            </h2>
            <p className="text-xs sm:text-sm text-[#A9C4D5] mt-1 font-medium">
              Fill in your details to get started
            </p>
          </div>

          {/* Role Switcher Tabs (Employee / HR / Admin) */}
          <div className="grid grid-cols-3 p-1.5 bg-[#0B3047] rounded-xl mb-4 gap-1.5 border border-[#24566B]">
            <button
              type="button"
              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                role === 'EMPLOYEE'
                  ? 'corporate-tab-active font-extrabold'
                  : 'corporate-tab-inactive'
              }`}
              onClick={() => {
                setRole('EMPLOYEE');
                setError('');
              }}
            >
              <span>👤</span>
              <span className="truncate">Employee</span>
            </button>
            <button
              type="button"
              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                role === 'HR'
                  ? 'corporate-tab-active font-extrabold'
                  : 'corporate-tab-inactive'
              }`}
              onClick={() => {
                setRole('HR');
                setError('');
              }}
            >
              <span>🛡️</span>
              <span className="truncate">HR</span>
            </button>
            <button
              type="button"
              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                role === 'ADMIN'
                  ? 'corporate-tab-active font-extrabold'
                  : 'corporate-tab-inactive'
              }`}
              onClick={() => {
                setRole('ADMIN');
                setError('');
              }}
            >
              <span>👑</span>
              <span className="truncate">Admin</span>
            </button>
          </div>

          {/* Error Alert Box */}
          {error && (
            <div className="bg-[#F87171]/15 border border-[#F87171]/40 text-[#F87171] px-4 py-2 rounded-xl text-xs font-medium mb-3 flex items-center gap-2.5 animate-pop-in">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Registration Form: Two Fields Per Row */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              {/* Row 1, Col 1: First Name */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1">
                  First Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#6A8EAA]">
                    <User size={15} />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Alex"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="corporate-input w-full pl-9 pr-3 py-2 text-xs rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Row 1, Col 2: Last Name */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1">
                  Last Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#6A8EAA]">
                    <User size={15} />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Rivera"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="corporate-input w-full pl-9 pr-3 py-2 text-xs rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Row 2, Col 1: Email Address */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#6A8EAA]">
                    <Mail size={15} />
                  </div>
                  <input
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="corporate-input w-full pl-9 pr-3 py-2 text-xs rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Row 2, Col 2: Phone Number */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#6A8EAA]">
                    <Phone size={15} />
                  </div>
                  <input
                    type="tel"
                    placeholder="+1 555 019 9000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="corporate-input w-full pl-9 pr-3 py-2 text-xs rounded-xl"
                  />
                </div>
              </div>

              {/* Row 3, Col 1: Department */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1 flex items-center gap-1.5">
                  <Building2 size={13} className="text-[#19D8E5]" />
                  <span>Department</span>
                </label>
                <div className="relative">
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="corporate-select w-full px-3 py-2 text-xs rounded-xl"
                  >
                    {meta.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3, Col 2: Branch */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1 flex items-center gap-1.5">
                  <MapPin size={13} className="text-[#00B8B0]" />
                  <span>Branch</span>
                </label>
                <div className="relative">
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="corporate-select w-full px-3 py-2 text-xs rounded-xl"
                  >
                    {meta.branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Shift (Spanning 2 columns for comfortable dropdown width) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1 flex items-center gap-1.5">
                  <Clock size={13} className="text-[#19D8E5]" />
                  <span>Shift</span>
                </label>
                <div className="relative">
                  <select
                    value={shiftId}
                    onChange={(e) => setShiftId(e.target.value)}
                    className="corporate-select w-full px-3 py-2 text-xs rounded-xl"
                  >
                    {meta.shifts.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 5, Col 1: Password */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6A8EAA]">
                    <Lock size={15} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="corporate-input w-full pl-10 pr-10 py-2 text-xs rounded-xl"
                    required
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#6A8EAA] hover:text-[#19D8E5] transition-colors focus:outline-none"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Row 5, Col 2: Confirm Password */}
              <div>
                <label className="block text-xs font-bold text-[#F8FAFC] mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6A8EAA]">
                    <Lock size={15} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="corporate-input w-full pl-10 pr-10 py-2 text-xs rounded-xl"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2.5 pt-1 text-xs">
              <input
                type="checkbox"
                id="terms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="corporate-checkbox mt-0.5"
              />
              <label htmlFor="terms" className="text-[#A9C4D5] text-[11px] leading-relaxed cursor-pointer select-none">
                I agree to the{' '}
                <Link to="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#19D8E5] hover:underline">Smart Attendance Terms</Link> and{' '}
                <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#19D8E5] hover:underline">Privacy Policy</Link>.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="corporate-btn-primary w-full mt-1.5 py-2.5 sm:py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 tracking-wide font-bold"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin text-[#041421]" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Register</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-3 text-xs text-[#6A8EAA]">
            <div className="flex-1 border-t border-[#24566B]/60"></div>
            <span className="px-3 font-semibold uppercase text-[10px] tracking-wider text-[#A9C4D5]">
              Or continue with
            </span>
            <div className="flex-1 border-t border-[#24566B]/60"></div>
          </div>

          {/* Google Sign-up */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading}
            className="corporate-btn-secondary w-full py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2.5"
          >
            {googleLoading ? (
              <>
                <Loader2 size={15} className="animate-spin text-[#19D8E5]" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <GoogleIcon />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Navigation link to Login */}
          <div className="mt-3 pt-2.5 border-t border-[#24566B]/50 text-center text-xs text-[#A9C4D5]">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#19D8E5] hover:text-[#00B8B0] hover:underline transition-colors ml-1">
              Sign In here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
