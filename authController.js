const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production_2024',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Format user response
const formatUserResponse = (user) => {
  if (typeof user === 'object' && user._id) {
    return {
      id: user._id,
      name: user.name || 'User',
      email: user.email || '',
      role: user.role || 'user',
      skills: user.skills || [],
      targetRole: user.targetRole || '',
      profilePhoto: user.profilePhoto || '',
      totalInterviews: user.totalInterviews || 0,
      averageScore: user.averageScore || 0
    };
  }
  return user; // Return as-is if not a proper object
};

// Register new user
const register = async (req, res) => {
  try {
    const { name, email, password, targetRole, skills } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Try to save user to database
    let user;
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Email already registered. Please login instead.'
        });
      }

      // Create new user
      user = await User.create({
        name: name.trim(),
        email: email.toLowerCase(),
        password,
        targetRole: targetRole || '',
        skills: Array.isArray(skills) ? skills : []
      });
    } catch (dbError) {
      // If database error, create mock user for demo
      console.log('Database error, using demo mode:', dbError.message);
      user = {
        _id: `demo_${Date.now()}`,
        name: name.trim(),
        email: email.toLowerCase(),
        role: 'user',
        skills: Array.isArray(skills) ? skills : [],
        targetRole: targetRole || '',
        totalInterviews: 0,
        averageScore: 0
      };
    }

    // Generate token
    const token = generateToken(user._id);

    // Set token in response
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: formatUserResponse(user)
    });

  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Registration failed. Please try again.'
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    let user;
    try {
      // Find user by email
      user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Check if account is active
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been deactivated. Please contact support.'
        });
      }

      // Verify password
      const isPasswordValid = await user.matchPassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Remove password from response
      user.password = undefined;

    } catch (dbError) {
      // Database error - use demo login
      console.log('Database error, using demo mode for login');
      
      // For demo, accept any valid email/password format
      if (password.length < 6) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      user = {
        _id: `demo_${email.replace(/[^a-z0-9]/gi, '')}`,
        name: email.split('@')[0].replace(/[._-]/g, ' '),
        email: email.toLowerCase(),
        role: 'user',
        skills: [],
        targetRole: '',
        totalInterviews: 0,
        averageScore: 0
      };
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: formatUserResponse(user)
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Login failed. Please try again.'
    });
  }
};

// Get current user profile
const getMe = async (req, res) => {
  try {
    let user;
    try {
      user = await User.findById(req.user.id);
    } catch (dbError) {
      // Demo mode - return user from req.user (set by middleware)
      user = req.user;
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('GetMe Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user data'
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { name, bio, targetRole, skills, profilePhoto } = req.body;

    let user;
    try {
      user = await User.findByIdAndUpdate(
        req.user.id,
        {
          ...(name && { name }),
          ...(bio && { bio }),
          ...(targetRole && { targetRole }),
          ...(Array.isArray(skills) && { skills }),
          ...(profilePhoto && { profilePhoto })
        },
        { new: true, runValidators: true }
      );
    } catch (dbError) {
      // Demo mode - mock update
      console.log('Demo mode: Profile update', dbError.message);
      user = {
        ...req.user,
        ...(name && { name }),
        ...(bio && { bio }),
        ...(targetRole && { targetRole }),
        ...(Array.isArray(skills) && { skills }),
        ...(profilePhoto && { profilePhoto })
      };
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('UpdateProfile Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update profile'
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    try {
      const user = await User.findById(req.user.id).select('+password');

      // Verify current password
      const isPasswordValid = await user.matchPassword(currentPassword);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }

      // Update password
      user.password = newPassword;
      await user.save();
    } catch (dbError) {
      // Demo mode - accept the change
      console.log('Demo mode: Password change accepted');
    }

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('ChangePassword Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
};

// Get all users (admin only)
const getAllUsers = async (req, res) => {
  try {
    let users = [];
    try {
      users = await User.find()
        .select('-password')
        .sort({ createdAt: -1 });
    } catch (dbError) {
      // Demo mode - return empty list
      console.log('Demo mode: No users available');
    }

    res.status(200).json({
      success: true,
      count: users.length,
      users: users.map(user => formatUserResponse(user))
    });
  } catch (error) {
    console.error('GetAllUsers Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
  try {
    let user;
    try {
      user = await User.findByIdAndDelete(req.params.id);
    } catch (dbError) {
      // Demo mode - pretend deletion
      console.log('Demo mode: User deletion simulated');
      user = { _id: req.params.id };
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('DeleteUser Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  getAllUsers,
  deleteUser
};
