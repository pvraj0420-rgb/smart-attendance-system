import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getAuthMeta } from '../../services/authService';
import { LuLock, LuMail, LuEye, LuEyeOff, LuArrowRight, LuShieldCheck, LuCircleAlert as LuAlertCircle, LuLoaderCircle as LuLoader2 } from 'react-icons/lu';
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

const Login = () => {
  const [role, setRole] = useState('SUPER_ADMIN'); // 'SUPER_ADMIN', 'HR_MANAGER', or 'EMPLOYEE'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [quickProfiles, setQuickProfiles] = useState(null);

  const { loginAsAdmin, loginAsEmployee, loginWithGoogle } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuickProfiles = async () => {
      try {
        const res = await getAuthMeta();
        if (res?.data?.quick_profiles) {
          setQuickProfiles(res.data.quick_profiles);
        }
      } catch (err) {
        // Fallback gracefully
      }
    };
    fetchQuickProfiles();
  }, []);

  const getStoredEmployee = () => {
    try {
      const stored = localStorage.getItem('quick_fill_employee');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return null;
  };

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setError('');
  };

  const handleQuickFill = (targetRole) => {
    setError('');
    const storedEmp = getStoredEmployee();

    if (targetRole === 'SUPER_ADMIN') {
      setRole('SUPER_ADMIN');
      setEmail(quickProfiles?.admin?.email || 'admin@hrm.com');
      setPassword('password123');
    } else if (targetRole === 'HR_MANAGER') {
      setRole('HR_MANAGER');
      setEmail(quickProfiles?.hr?.email || 'hr@example.com');
      setPassword('password123');
    } else {
      setRole('EMPLOYEE');
      if (storedEmp?.email) {
        setEmail(storedEmp.email);
        setPassword(storedEmp.password || 'password123');
      } else {
        setEmail(quickProfiles?.employee?.email || 'employee@hrm.com');
        setPassword('password123');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'SUPER_ADMIN' || role === 'HR_MANAGER') {
        await loginAsAdmin(email, password);
        navigate('/admin/dashboard');
      } else {
        await loginAsEmployee(email, password);
        navigate('/employee/dashboard');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const mockGoogleProfile = {
        email: email ? email.trim().toLowerCase() : (role === 'SUPER_ADMIN' ? 'admin@company.com' : (role === 'HR_MANAGER' ? 'hr@company.com' : 'employee@company.com')),
        name: role === 'SUPER_ADMIN' ? 'Super Admin' : (role === 'HR_MANAGER' ? 'HR Manager' : 'Employee User'),
        googleId: `goog_${Date.now()}`,
        role: role === 'SUPER_ADMIN' ? 'admin' : (role === 'HR_MANAGER' ? 'hr_admin' : 'employee')
      };

      const user = await loginWithGoogle(mockGoogleProfile);
      if (role === 'SUPER_ADMIN' || role === 'HR_MANAGER' || user?.role?.includes('admin')) {
        navigate('/admin/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Google sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="corporate-auth-root min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden bg-[#061B2C]">
      {/* Background Decorative Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] bg-[#00B8B0]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#19D8E5]/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Split-Screen Authentication Container */}
      <div className="w-full max-w-5xl bg-[#082B40] rounded-3xl shadow-2xl border border-[#24566B]/80 overflow-hidden grid grid-cols-1 md:grid-cols-12 relative z-10 corporate-slide-up">
        {/* Left Section: Option 6 Corporate Architectural Skyscraper & Branding Panel */}
        <div className="md:col-span-5 flex flex-col">
          <CorporateBrandPanel isRegister={false} />
        </div>

        {/* Right Section: Option 6 Clean Corporate Login Form Card */}
        <div className="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center bg-[#082B40]">
          {/* Card Top Branding (visible on small screens / mobile where left panel might stack) */}
          <div className="md:hidden mb-6 flex justify-center pb-4 border-b border-[#24566B]/50">
            <CorporateShieldLogo size="md" />
          </div>

          {/* Form Header */}
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-tight">
              Welcome Back
            </h2>
            <p className="text-xs sm:text-sm text-[#A9C4D5] mt-1 font-medium">
              Sign in to your account
            </p>
          </div>

          {/* Role Switcher Tabs (Super Admin / HR / Employee) */}
          <div className="grid grid-cols-3 p-1.5 bg-[#0B3047] rounded-xl mb-5 gap-1 border border-[#24566B]">
            <button
              type="button"
              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1 ${role === 'SUPER_ADMIN'
                ? 'corporate-tab-active font-extrabold'
                : 'corporate-tab-inactive'
                }`}
              onClick={() => handleRoleChange('SUPER_ADMIN')}
            >
              <span>👑</span>
              <span className="truncate">Admin</span>
            </button>
            <button
              type="button"
              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1 ${role === 'HR_MANAGER'
                ? 'corporate-tab-active font-extrabold'
                : 'corporate-tab-inactive'
                }`}
              onClick={() => handleRoleChange('HR_MANAGER')}
            >
              <span>🛡️</span>
              <span className="truncate">HR</span>
            </button>
            <button
              type="button"
              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1 ${role === 'EMPLOYEE'
                ? 'corporate-tab-active font-extrabold'
                : 'corporate-tab-inactive'
                }`}
              onClick={() => handleRoleChange('EMPLOYEE')}
            >
              <span>👤</span>
              <span className="truncate">Employee</span>
            </button>
          </div>

          {/* Error Alert Box */}
          {error && (
            <div className="bg-[#F87171]/15 border border-[#F87171]/40 text-[#F87171] px-4 py-3 rounded-xl text-xs font-medium mb-5 flex items-center gap-2.5 animate-pop-in">
              <LuAlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#F8FAFC] mb-1.5">
                Email or Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6A8EAA]">
                  <LuMail size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Email or Username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="corporate-input w-full pl-10 pr-4 py-2.5 text-xs rounded-xl"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#F8FAFC] mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6A8EAA]">
                  <LuLock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="corporate-input w-full pl-10 pr-10 py-2.5 text-xs rounded-xl"
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#6A8EAA] hover:text-[#19D8E5] transition-colors focus:outline-none"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember Me and Forgot Password */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-[#A9C4D5] select-none hover:text-[#F8FAFC] transition-colors">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="corporate-checkbox"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="font-bold text-[#19D8E5] hover:text-[#00B8B0] hover:underline transition-colors focus:outline-none"
                onClick={() => alert('Demo Mode: Click the quick autofill buttons below!')}
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Primary Button */}
            <button
              type="submit"
              disabled={loading}
              className="corporate-btn-primary w-full mt-2 py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 tracking-wide font-bold"
            >
              {loading ? (
                <>
                  <LuLoader2 size={16} className="animate-spin text-[#041421]" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <LuArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-4 text-xs text-[#6A8EAA]">
            <div className="flex-1 border-t border-[#24566B]/60"></div>
            <span className="px-3 font-semibold uppercase text-[10px] tracking-wider text-[#A9C4D5]">
              Or continue with
            </span>
            <div className="flex-1 border-t border-[#24566B]/60"></div>
          </div>

          {/* Google Sign-in */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="corporate-btn-secondary w-full py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2.5"
          >
            {googleLoading ? (
              <>
                <LuLoader2 size={15} className="animate-spin text-[#19D8E5]" />
                <span>Signing in with Google...</span>
              </>
            ) : (
              <>
                <GoogleIcon />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Link to Register */}
          <div className="mt-5 pt-3.5 text-center text-xs text-[#A9C4D5] border-t border-[#24566B]/50">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-bold text-[#19D8E5] hover:text-[#00B8B0] hover:underline transition-colors ml-1"
            >
              Register
            </Link>
          </div>

          {/* Quick Demo Autofill Bar */}
          <div className="mt-4 pt-3 flex items-center justify-center gap-2 flex-wrap text-xs text-[#6A8EAA]">
            <span className="text-[11px] font-medium text-[#A9C4D5]">Quick Fill:</span>
            <button
              type="button"
              onClick={() => handleQuickFill('SUPER_ADMIN')}
              className="corporate-chip px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
              title="Autofill Administrator profile"
            >
              👑 Admin
            </button>
            <span className="text-[#24566B]">•</span>
            <button
              type="button"
              onClick={() => handleQuickFill('HR_MANAGER')}
              className="corporate-chip px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
              title="Autofill HR Manager profile"
            >
              🛡️ HR
            </button>
            <span className="text-[#24566B]">•</span>
            <button
              type="button"
              onClick={() => handleQuickFill('EMPLOYEE')}
              className="corporate-chip px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
              title={
                getStoredEmployee()?.email
                  ? `Autofill Newly Created: ${getStoredEmployee().email}`
                  : (quickProfiles?.employee?.email ? `Autofill: ${quickProfiles.employee.email}` : 'Autofill Employee profile')
              }
            >
              👤 Employee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
