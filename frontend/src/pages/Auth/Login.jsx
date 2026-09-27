import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Users, Lock, Mail, Eye, EyeOff, ShieldCheck, QrCode, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24">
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

  const { loginAsAdmin, loginAsEmployee, loginWithGoogle } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setError('');
  };

  const handleQuickFill = (demoRole) => {
    setRole(demoRole);
    setError('');
    if (demoRole === 'SUPER_ADMIN') {
      setEmail('admin@hrm.com');
      setPassword('password123');
    } else if (demoRole === 'HR_MANAGER') {
      setEmail('hr@example.com');
      setPassword('password123');
    } else {
      setEmail('alex@hrm.com');
      setPassword('password123');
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
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 relative overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl bg-white dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden grid grid-cols-1 md:grid-cols-12 relative z-10">
        {/* Left Side: Smart Attendance Branding & Features */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#1e3a8a] via-[#1e40af] to-[#0f172a] text-white p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-500/30 border border-blue-400/40 flex items-center justify-center text-white shadow-inner">
                <ShieldCheck size={24} />
              </div>
              <div>
                <div className="font-extrabold text-lg leading-tight tracking-tight text-white">SMART HRM</div>
                <div className="text-[10px] font-bold text-blue-300 tracking-wider uppercase">ATTENDANCE SYSTEM</div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 my-4 text-center">
              <div className="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold mb-3">
                ● ROLE-BASED ACCESS ACTIVE
              </div>
              <div className="w-16 h-16 rounded-2xl bg-white/10 mx-auto flex items-center justify-center mb-3 text-blue-300">
                <QrCode size={34} />
              </div>
              <h3 className="font-bold text-sm text-white mb-1">
                Multi-Tier Role Management
              </h3>
              <p className="text-xs text-blue-100/70 leading-relaxed">
                👑 Super Admin • 🛡️ HR Department • 👤 Employee Self-Service
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-blue-800/60 flex items-center justify-between text-xs font-semibold text-blue-200">
            <div className="flex items-center gap-1.5">
              <Clock size={15} className="text-blue-400" />
              <span>Live Server Sync</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-400" />
              <span>Granular RBAC</span>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome Back!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Select your role and sign in to access your portal
            </p>
          </div>

          {/* Role Switcher Tabs (3 Roles) */}
          <div className="grid grid-cols-3 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4 gap-1">
            <button
              type="button"
              className={`py-2 text-[11px] font-bold rounded-lg transition-all ${
                role === 'SUPER_ADMIN'
                  ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              onClick={() => handleRoleChange('SUPER_ADMIN')}
            >
              👑 Admin
            </button>
            <button
              type="button"
              className={`py-2 text-[11px] font-bold rounded-lg transition-all ${
                role === 'HR_MANAGER'
                  ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              onClick={() => handleRoleChange('HR_MANAGER')}
            >
              🛡️ HR
            </button>
            <button
              type="button"
              className={`py-2 text-[11px] font-bold rounded-lg transition-all ${
                role === 'EMPLOYEE'
                  ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              onClick={() => handleRoleChange('EMPLOYEE')}
            >
              👤 Employee
            </button>
          </div>

          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 px-4 py-2.5 rounded-xl text-xs font-semibold mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Email or Username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white transition"
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Remember Me</span>
              </label>
              <button
                type="button"
                className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
                onClick={() => alert('Demo Mode: Click the quick autofill buttons below!')}
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                'Authenticating...'
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Divider & Google Sign In Button Below */}
          <div className="flex items-center my-3.5 text-xs text-slate-400 dark:text-slate-500">
            <div className="flex-1 border-t border-slate-200 dark:border-slate-800"></div>
            <span className="px-3 font-semibold uppercase text-[10px]">Or continue with</span>
            <div className="flex-1 border-t border-slate-200 dark:border-slate-800"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full py-2.5 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2.5 disabled:opacity-50"
          >
            <GoogleIcon />
            <span>{googleLoading ? 'Signing in with Google...' : 'Continue with Google'}</span>
          </button>

          {/* New Register Link */}
          <div className="mt-4 pt-3 text-center text-xs text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
              Create an Account / Register
            </Link>
          </div>

          {/* Quick Demo Autofill Links */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-1.5 flex-wrap text-xs text-slate-500 dark:text-slate-400">
            <span>Quick Fill:</span>
            <button
              type="button"
              onClick={() => handleQuickFill('SUPER_ADMIN')}
              className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
            >
              👑 Admin
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleQuickFill('HR_MANAGER')}
              className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 font-bold hover:bg-purple-100 dark:hover:bg-purple-900/50 transition"
            >
              🛡️ HR
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleQuickFill('EMPLOYEE')}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition"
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
