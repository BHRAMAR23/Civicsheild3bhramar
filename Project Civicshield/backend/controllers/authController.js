const jwt = require('jsonwebtoken');
const StaffUser = require('../models/StaffUser');
const Reporter = require('../models/Reporter');
const Tenant = require('../models/Tenant');
const { sendOTP, verifyOTP } = require('../services/twilioService');

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const { normalizePhone } = require('../utils/phone');

// POST /api/auth/send-otp
// Send OTP to a phone number (checks both StaffUser and Reporter)
exports.sendOtp = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ error: 'Phone and password are required.' });

    const normalized = normalizePhone(phone);
    let user = await StaffUser.findOne({ phone: normalized });
    
    if (!user) {
      user = await Reporter.findOne({ phone: normalized });
    }

    if (!user) return res.status(404).json({ error: 'No account found with this phone number.' });
    if (!user.isActive) return res.status(403).json({ error: 'This account is inactive.' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Incorrect password.' });

    const result = await sendOTP(normalized);
    return res.json({
      success: true,
      message: result.message,
      testMode: result.testMode || false,
      ...(result.testOTP && { testOTP: result.testOTP }),
    });
  } catch (error) {
    console.error('sendOtp error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/auth/verify-otp
// Verify OTP + password for both Staff and Reporters
exports.verifyOtpAndLogin = async (req, res) => {
  try {
    const { phone, otp, password } = req.body;
    if (!phone || !otp || !password)
      return res.status(400).json({ error: 'Phone, OTP, and password are required.' });

    const normalized = normalizePhone(phone);

    // Verify OTP
    const otpResult = await verifyOTP(normalized, otp);
    if (!otpResult.valid)
      return res.status(401).json({ error: otpResult.message || 'Invalid or expired OTP.' });

    // Verify password and identify account type
    let user = await StaffUser.findOne({ phone: normalized }).populate('tenantId');
    let userType = 'staff';

    if (!user) {
      user = await Reporter.findOne({ phone: normalized });
      userType = 'reporter';
    }

    if (!user) return res.status(404).json({ error: 'Account not found.' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Incorrect password.' });

    if (!user.isActive) return res.status(403).json({ error: 'Account is inactive.' });

    if (userType === 'staff') {
      if (user.tenantId?.isSuspended && user.role !== 'SuperAdmin')
        return res.status(403).json({ error: 'Your organization account has been suspended.' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken({
      id: user._id,
      role: user.role || 'Reporter',
      tenantId: user.tenantId?._id || user.tenantId,
      userType,
    });

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role || 'Reporter',
        tenantId: user.tenantId?._id || user.tenantId,
        orgName: user.tenantId?.orgName || 'Reporter Access',
      },
    });
  } catch (error) {
    console.error('verifyOtpAndLogin error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/auth/reporter-login
// Direct login for reporters (no OTP)
exports.reporterLogin = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password)
      return res.status(400).json({ error: 'Phone and password are required.' });

    const normalized = normalizePhone(phone);
    const reporter = await Reporter.findOne({ phone: normalized });
    if (!reporter) return res.status(404).json({ error: 'No reporter account found with this phone number.' });

    const isMatch = await reporter.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Incorrect password.' });

    if (!reporter.isActive) return res.status(403).json({ error: 'Account is inactive.' });

    reporter.lastLogin = new Date();
    await reporter.save({ validateBeforeSave: false });

    const token = signToken({
      id: reporter._id,
      role: 'Reporter',
      userType: 'reporter',
    });

    return res.json({
      success: true,
      token,
      user: {
        id: reporter._id,
        name: reporter.name,
        phone: reporter.phone,
        role: 'Reporter',
      },
    });
  } catch (error) {
    console.error('reporterLogin error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/auth/reporter-register
exports.reporterRegister = async (req, res) => {
  try {
    const { phone, password, name, email } = req.body;
    if (!phone || !password)
      return res.status(400).json({ error: 'Phone and password are required.' });

    const normalized = normalizePhone(phone);
    const existing = await Reporter.findOne({ phone: normalized });
    if (existing) return res.status(409).json({ error: 'An account with this phone number already exists.' });

    const reporter = await Reporter.create({ phone: normalized, passwordHash: password, name, email });

    const token = signToken({ id: reporter._id, role: 'Reporter', userType: 'reporter' });

    return res.status(201).json({
      success: true,
      token,
      user: { id: reporter._id, name: reporter.name, phone: reporter.phone, role: 'Reporter' },
    });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({ error: 'Phone or email already in use.' });
    res.status(500).json({ error: error.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    let user;
    if (req.user.userType === 'staff') {
      user = await StaffUser.findById(req.user.id).populate('tenantId', 'orgName organizationId sectorType');
    } else {
      user = await Reporter.findById(req.user.id);
    }
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PATCH /api/auth/update-profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, department, currentPassword, newPassword } = req.body;

    let user;
    if (req.user.userType === 'staff') {
      user = await StaffUser.findById(req.user.id);
    } else {
      user = await Reporter.findById(req.user.id);
    }

    if (!user) return res.status(404).json({ error: 'User not found.' });

    // Update basic fields
    if (name) user.name = name.trim();
    if (email) user.email = email.trim().toLowerCase();
    if (department !== undefined && req.user.userType === 'staff') user.department = department;

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required to set a new password.' });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters.' });
      }
      user.passwordHash = newPassword; // pre-save hook will hash it
    }

    await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role || 'Reporter',
        department: user.department,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Email is already in use by another account.' });
    }
    res.status(500).json({ error: error.message });
  }
};

// POST /api/auth/make-super-admin
// Elevate/create a SuperAdmin user with their phone number
exports.makeSuperAdmin = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

    const normalized = normalizePhone(phone);

    // Get default tenant or any tenant
    let tenant = await Tenant.findOne({ isDefault: true });
    if (!tenant) {
      tenant = await Tenant.findOne();
    }
    if (!tenant) {
      tenant = await Tenant.create({
        organizationId: 'CIVICSHIELD-MAIN',
        orgName: 'CivicShield Platform',
        sectorType: 'Technology',
        contactEmail: 'admin@civicshield.io',
        contactPhone: '+91-8575599561',
        address: 'Guwahati, Assam, India',
        isDefault: true,
        subscriptionPlan: 'premium',
      });
    }

    let user = await StaffUser.findOne({ phone: normalized });
    if (user) {
      user.role = 'SuperAdmin';
      user.isOrgAdmin = true;
      if (password) {
        user.passwordHash = password; // pre-save hook will hash
      }
      await user.save();
    } else {
      user = await StaffUser.create({
        tenantId: tenant._id,
        name: 'Super Admin User',
        email: `admin_${Date.now()}@civicshield.io`,
        phone: normalized,
        passwordHash: password || 'Super@1234',
        role: 'SuperAdmin',
        isOrgAdmin: true,
        department: 'Platform Administration',
      });
    }

    return res.json({
      success: true,
      message: `User ${normalized} has been successfully promoted to SuperAdmin.`,
      user: {
        id: user._id,
        phone: user.phone,
        role: user.role,
        tenantId: tenant._id,
      },
    });
  } catch (error) {
    console.error('makeSuperAdmin error:', error.message);
    res.status(500).json({ error: error.message });
  }
};