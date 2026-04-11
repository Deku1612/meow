const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { generateToken } = require('../middleware/authMiddleware');
const { sendEmail } = require('../utils/emailService');

// @desc    Register user
// @route   POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  const user = await User.create({ name, email, phone, password });

  // Generate and send OTP for email verification
  const otp = user.generateOTP();
  await user.save();

  try {
    await sendEmail({
      to: email,
      subject: 'Verify your email - Khushi Enterprise',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #d4a0a0;">Welcome to Khushi Enterprise! 🧼</h2>
          <p>Your OTP for email verification is:</p>
          <div style="background: #f9f0f0; padding: 20px; text-align: center; border-radius: 8px;">
            <h1 style="color: #c47b7b; letter-spacing: 8px;">${otp}</h1>
          </div>
          <p>This OTP expires in 10 minutes.</p>
        </div>
      `,
    });
  } catch (err) {
    console.error('Email send failed:', err.message);
  }

  res.status(201).json({
    success: true,
    message: 'Registration successful. Please verify your email with the OTP sent.',
    userId: user._id,
  });
});

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
const verifyOTP = asyncHandler(async (req, res) => {
  const { userId, otp } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (!user.otp || user.otp.code !== otp) {
    res.status(400);
    throw new Error('Invalid OTP');
  }

  if (user.otp.expiresAt < new Date()) {
    res.status(400);
    throw new Error('OTP has expired. Please request a new one.');
  }

  user.isVerified = true;
  user.otp = undefined;
  await user.save();

  const token = generateToken(user._id);
  res.json({
    success: true,
    message: 'Email verified successfully',
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
    },
  });
});

// @desc    Login user
// @route   POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

if (!user.isVerified && user.role !== 'admin') {
  res.status(401);
  throw new Error('Please verify your email first');
}

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const token = generateToken(user._id);
  res.json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
    },
  });
});

// @desc    Forgot password - send OTP
// @route   POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error('No user found with this email');
  }

  const otp = user.generateOTP();
  await user.save();

  await sendEmail({
    to: email,
    subject: 'Password Reset OTP - Khushi Enterprise',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
        <h2 style="color: #d4a0a0;">Password Reset Request 🔐</h2>
        <p>Your OTP to reset password is:</p>
        <div style="background: #f9f0f0; padding: 20px; text-align: center; border-radius: 8px;">
          <h1 style="color: #c47b7b; letter-spacing: 8px;">${otp}</h1>
        </div>
        <p>This OTP expires in 10 minutes. If you didn't request this, please ignore.</p>
      </div>
    `,
  });

  res.json({
    success: true,
    message: 'OTP sent to your email',
    userId: user._id,
  });
});

// @desc    Reset password
// @route   POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { userId, otp, newPassword } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (!user.otp || user.otp.code !== otp || user.otp.expiresAt < new Date()) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  user.password = newPassword;
  user.otp = undefined;
  await user.save();

  res.json({ success: true, message: 'Password reset successful' });
});

// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
const resendOTP = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const otp = user.generateOTP();
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'New OTP - Khushi Enterprise',
    html: `<h2>Your new OTP is: <strong style="color: #c47b7b;">${otp}</strong></h2><p>Expires in 10 minutes.</p>`,
  });

  res.json({ success: true, message: 'New OTP sent to your email' });
});

// @desc    Get current user profile
// @route   GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist', 'name images price');
  res.json({ success: true, user });
});

// @desc    Update profile
// @route   PUT /api/auth/update-profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;

  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (address) {
    if (address.isDefault) {
      user.address.forEach((a) => { a.isDefault = false; });
    }
    user.address.push(address);
  }

  await user.save();
  res.json({ success: true, user });
});

// @desc    Toggle wishlist
// @route   POST /api/auth/wishlist/:productId
const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const productId = req.params.productId;

  const idx = user.wishlist.indexOf(productId);
  if (idx === -1) {
    user.wishlist.push(productId);
  } else {
    user.wishlist.splice(idx, 1);
  }

  await user.save();
  res.json({
    success: true,
    wishlist: user.wishlist,
    message: idx === -1 ? 'Added to wishlist' : 'Removed from wishlist',
  });
});

module.exports = {
  register, verifyOTP, login, forgotPassword,
  resetPassword, resendOTP, getMe, updateProfile, toggleWishlist,
};
