//NPM Packages
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require('jsonwebtoken');

//Utils
const generateToken = require('../utils/genrateToken');

//Models
const User = require('../models/user');
const Tenant = require("../models/tenants");

/**
 * @desciption create user
 * @route POST /api/user/register
 * @access Public
 */
module.exports.register = async (req, res) => {
  const { fullName, email, password, tenantName, role } = req.body;
  try {
    // Validate required fields
    if (!fullName || !email || !password || !tenantName) {
      return res.status(400).json({ status: false, msg: 'fullName, email, password, and tenantName are required' });
    }

    // Look up tenant by name and use its id
    const t = await Tenant.findOne({ where: { name: tenantName } });
    if (!t) return res.status(404).json({ status: false, msg: 'Tenant not found' });
    const tenantId = t.id;

    const existing = await User.findOne({ where: { email, tenantId } });
    if (existing) return res.status(409).json({ status: false, msg: 'Email already in use for this tenant' });
 
    const hashedPwd = await bcrypt.hash(password, 10);
    const user = await User.create({ fullName, email, password: hashedPwd, tenantId, role: role || 'User' });

    return res.status(201).json({ status: true, user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, tenantId: user.tenantId } });
  }
  catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      msg: error.message
    });
  }
}

/**
 * @desciption login user
 * @route POST /api/user/login
 * @access Public
 */
module.exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ status: false, msg: 'email, password are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ status: false, msg: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ status: false, msg: 'Invalid credentials' });

    const { accessToken, refreshToken, hashedRefreshToken } = generateToken(user);
    user.refreshToken = hashedRefreshToken;
    await user.save();

    res.cookie('rt', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/api/users',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24 * 14
    });

    return res.json({ status: true, accessToken, role: user.role });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, msg: err.message });
  }
};

/**
 * @desciption refresh token
 * @route POST /api/user/refresh
 * @access Public
 */
module.exports.refresh = async (req, res) => {
  // Prefer cookie; fallback to body for non-browser clients
  const refreshToken = req.cookies?.rt || req.body?.refreshToken;
  try {
    if (!refreshToken) return res.status(400).json({ status: false, msg: 'refreshToken is required' });

    const hashed = crypto.createHash('sha256').update(refreshToken).digest('hex');
    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (e) {
      return res.status(401).json({ status: false, msg: 'Invalid refresh token' });
    }

    const user = await User.findByPk(payload.id);
    if (!user || !user.refreshToken || user.refreshToken !== hashed) {
      return res.status(401).json({ status: false, msg: 'Refresh token not recognized' });
    }

    // Rotate tokens
    const tokens = generateToken(user);
    user.refreshToken = tokens.hashedRefreshToken;
    await user.save();

    // Rotate cookie with new refresh token
    res.cookie('rt', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/users',
      maxAge: 1000 * 60 * 60 * 24 * 14
    });

    return res.json({ status: true, accessToken: tokens.accessToken });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, msg: err.message });
  }
};

/**
 * @desciption logout user
 * @route POST /api/user/logout
 * @access Private
 */
module.exports.logout = async (req, res) => {
  const userId = req.user?.id;
  try {
    
    if (!userId) return res.status(401).json({ status: false, msg: 'Unauthorized' });
    const user = await User.findByPk(userId);
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    // Clear refresh token cookie
    res.clearCookie('rt', { path: '/api/users' });
    return res.json({ status: true, msg: 'Logged out' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, msg: err.message });
  }
};


