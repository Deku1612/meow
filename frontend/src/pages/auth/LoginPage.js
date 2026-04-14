// LoginPage.js
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.success) {
      if (result.user.role === 'admin') {
        navigate('/admin');
      } else {
        const from = location.state?.from?.pathname ? (location.state.from.pathname + (location.state.from.search || '')) : '/';
        navigate(from);
      }
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-rose-800 to-pink-900 text-white flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="relative z-10 text-center">
          <div className="text-7xl mb-6">🧼</div>
          <h1 className="font-display text-4xl font-bold mb-4">Khushi Enterprise</h1>
          <p className="text-rose-200 text-lg leading-relaxed max-w-sm">
            Pure, handcrafted soaps made with love and the finest natural ingredients.
          </p>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="text-center mb-8">
              <div className="text-4xl mb-3">👋</div>
              <h2 className="font-display text-2xl font-bold text-gray-900">Welcome Back</h2>
              <p className="text-gray-400 mt-1">Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    className="input-field pl-11" placeholder="you@example.com" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    className="input-field pl-11 pr-11" placeholder="Your password" required />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
              </div>
              <div className="flex justify-end mb-2">
                <Link to="/forgot-password" className="text-sm text-rose-500 hover:underline">Forgot password?</Link>
              </div>
              <div className="flex items-start gap-2 mb-4">
                <input type="checkbox" required id="policy" checked={agreedToPolicy} onChange={e => setAgreedToPolicy(e.target.checked)} className="mt-1 w-4 h-4 text-rose-500 rounded border-gray-300 focus:ring-rose-500" />
                <label htmlFor="policy" className="text-xs text-gray-500 leading-relaxed">
                  I agree to Khushi Enterprise's <Link to="/policy" className="text-rose-500 hover:underline border-b border-transparent">Terms of Service and Privacy Policy</Link>.
                </label>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Signing in...</span> : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-400 mt-6">
              Don't have an account? <Link to="/register" className="text-rose-500 font-medium hover:underline">Sign Up</Link>
            </p>

            {/* Demo credentials */}
            <div className="mt-5 bg-rose-50 rounded-xl p-4 text-xs text-gray-500">
              <p className="font-semibold text-gray-700 mb-1">Demo Credentials:</p>
              <p>Admin: admin@khushienterprise.com / admin123</p>
              <p>User: priya@example.com / user123</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
