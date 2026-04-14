import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiPhone } from 'react-icons/fi';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [step, setStep] = useState('register'); // register | otp
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const { loginDirect } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      setUserId(res.data.userId);
      setStep('otp');
      toast.success('OTP sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPChange = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[i] = val;
    setOtp(newOtp);
    if (val && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
  };

  const handleVerifyOTP = async () => {
    const code = otp.join('');
    if (code.length !== 6) { toast.error('Enter complete OTP'); return; }
    setLoading(true);
    try {
      const res = await authAPI.verifyOTP({ userId, otp: code });
      localStorage.setItem('ke_token', res.data.token);
      localStorage.setItem('ke_user', JSON.stringify(res.data.user));
      loginDirect(res.data.token, res.data.user);
      toast.success('Account verified! Welcome 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-800 to-rose-800 text-white flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="relative z-10 text-center">
          <div className="text-7xl mb-6">🌸</div>
          <h2 className="font-display text-3xl font-bold mb-4">Join the Family</h2>
          <p className="text-purple-200 leading-relaxed max-w-sm">Create your account and explore handcrafted soaps, build custom bars, and get personalised recommendations.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <AnimatePresence mode="wait">
              {step === 'register' ? (
                <motion.div key="register" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="text-center mb-8">
                    <div className="text-4xl mb-3">✨</div>
                    <h2 className="font-display text-2xl font-bold text-gray-900">Create Account</h2>
                    <p className="text-gray-400 mt-1">Join Khushi Enterprise today</p>
                  </div>
                  <form onSubmit={handleRegister} className="space-y-4">
                    {[
                      { icon: FiUser, key: 'name', label: 'Full Name', type: 'text', placeholder: 'Your full name' },
                      { icon: FiMail, key: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
                      { icon: FiPhone, key: 'phone', label: 'Phone (optional)', type: 'tel', placeholder: '10-digit mobile' },
                      { icon: FiLock, key: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters' },
                      { icon: FiLock, key: 'confirmPassword', label: 'Confirm Password', type: 'password', placeholder: 'Repeat password' },
                    ].map(({ icon: Icon, key, label, type, placeholder }) => (
                      <div key={key}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                        <div className="relative">
                          <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                          <input type={type} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                            className="input-field pl-10" placeholder={placeholder} required={key !== 'phone'} />
                        </div>
                      </div>
                    ))}
                    <div className="flex items-start gap-2 pt-2 mb-2">
                      <input type="checkbox" required id="policy" checked={agreedToPolicy} onChange={e => setAgreedToPolicy(e.target.checked)} className="mt-1 w-4 h-4 text-rose-500 rounded border-gray-300 focus:ring-rose-500" />
                      <label htmlFor="policy" className="text-xs text-gray-500 leading-relaxed">
                        I agree to Khushi Enterprise's <Link to="/policy" className="text-rose-500 hover:underline">Terms of Service and Privacy Policy</Link>.
                      </label>
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 mt-2">
                      {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                  </form>
                  <p className="text-center text-sm text-gray-400 mt-6">
                    Already have an account? <Link to="/login" className="text-rose-500 font-medium hover:underline">Sign In</Link>
                  </p>
                </motion.div>
              ) : (
                <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <div className="text-center mb-8">
                    <div className="text-5xl mb-3">📧</div>
                    <h2 className="font-display text-2xl font-bold text-gray-900">Verify Email</h2>
                    <p className="text-gray-400 mt-1">Enter the 6-digit OTP sent to <strong>{form.email}</strong></p>
                  </div>
                  <div className="flex gap-2 justify-center mb-6">
                    {otp.map((digit, i) => (
                      <input key={i} id={`otp-${i}`} type="text" maxLength={1} value={digit}
                        onChange={e => handleOTPChange(i, e.target.value)}
                        onKeyDown={e => { if (e.key === 'Backspace' && !digit && i > 0) document.getElementById(`otp-${i-1}`)?.focus(); }}
                        className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-rose-400 focus:outline-none transition-colors"
                      />
                    ))}
                  </div>
                  <button onClick={handleVerifyOTP} disabled={loading} className="btn-primary w-full py-3.5">
                    {loading ? 'Verifying...' : 'Verify & Continue'}
                  </button>
                  <button onClick={() => authAPI.resendOTP({ userId }).then(() => toast.success('OTP resent!'))}
                    className="w-full text-center text-sm text-rose-500 hover:underline mt-4">
                    Resend OTP
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
