import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [step, setStep] = useState('email'); // email | otp | reset
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState('');
  const [passwords, setPasswords] = useState({ newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const sendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.forgotPassword({ email });
      setUserId(res.data.userId);
      setStep('otp');
      toast.success('OTP sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const verifyAndReset = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword({ userId, otp, newPassword: passwords.newPassword });
      toast.success('Password reset successfully!');
      setStep('done');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <AnimatePresence mode="wait">
            {step === 'email' && (
              <motion.div key="email" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="text-center mb-8">
                  <div className="text-5xl mb-3">🔐</div>
                  <h2 className="font-display text-2xl font-bold text-gray-900">Forgot Password</h2>
                  <p className="text-gray-400 mt-1">Enter your email to receive an OTP</p>
                </div>
                <form onSubmit={sendOTP} className="space-y-4">
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    className="input-field" placeholder="your@email.com" required />
                  <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                    {loading ? 'Sending...' : 'Send OTP'}
                  </button>
                </form>
                <p className="text-center text-sm mt-4"><Link to="/login" className="text-rose-500">Back to Login</Link></p>
              </motion.div>
            )}
            {step === 'otp' && (
              <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="text-center mb-8">
                  <div className="text-5xl mb-3">✉️</div>
                  <h2 className="font-display text-2xl font-bold text-gray-900">Enter OTP & New Password</h2>
                </div>
                <form onSubmit={verifyAndReset} className="space-y-4">
                  <input value={otp} onChange={e => setOtp(e.target.value)}
                    className="input-field text-center text-2xl tracking-widest" placeholder="Enter 6-digit OTP" maxLength={6} required />
                  <input type="password" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
                    className="input-field" placeholder="New password" required />
                  <input type="password" value={passwords.confirmPassword} onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))}
                    className="input-field" placeholder="Confirm new password" required />
                  <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </button>
                </form>
              </motion.div>
            )}
            {step === 'done' && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
                <div className="text-6xl mb-4">✅</div>
                <h2 className="font-display text-2xl font-bold text-gray-900 mb-2">Password Reset!</h2>
                <p className="text-gray-400 mb-6">You can now login with your new password.</p>
                <Link to="/login" className="btn-primary inline-block">Go to Login</Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;
