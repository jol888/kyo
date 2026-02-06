const express = require('express');
const passport = require('passport');
const router = express.Router();
const authConfig = require('../config/auth');
const database = require('../config/database');

// Initialize passport
authConfig.initPassport();

/**
 * @route GET /api/auth/github
 * @desc Authenticate with GitHub
 * @access Public
 */
router.get('/github', passport.authenticate('github'));

/**
 * @route GET /api/auth/github/callback
 * @desc GitHub OAuth callback
 * @access Public
 */
router.get('/github/callback', 
  passport.authenticate('github', { 
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=auth_failed`,
    session: false 
  }),
  async (req, res) => {
    try {
      // Generate JWT token
      const token = authConfig.generateJWT(req.user);
      
      // Redirect to frontend with token
      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
    } catch (error) {
      console.error('GitHub callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=internal_error`);
    }
  }
);

/**
 * @route GET /api/auth/me
 * @desc Get current user info
 * @access Private
 */
router.get('/me', authConfig.authenticateJWT, async (req, res) => {
  try {
    const user = await database.findOne('users', { id: req.user.id });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Remove sensitive information
    const { password_hash, verification_token, verification_expires, reset_token, reset_expires, ...safeUser } = user;
    
    res.json({
      user: safeUser,
      permissions: {
        can_create_project: user.email_verified,
        can_edit_project: true,
        can_delete_project: true
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/verify-email
 * @desc Verify email with token
 * @access Public
 */
router.post('/verify-email', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }
    
    const result = await authConfig.verifyEmailToken(token);
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    
    // Generate new JWT with updated verification status
    const newToken = authConfig.generateJWT(result.user);
    
    res.json({
      success: true,
      message: 'Email verified successfully',
      token: newToken,
      user: {
        id: result.user.id,
        email: result.user.email,
        username: result.user.username,
        email_verified: true
      }
    });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/resend-verification
 * @desc Resend verification email
 * @access Private
 */
router.post('/resend-verification', authConfig.authenticateJWT, async (req, res) => {
  try {
    const user = await database.findOne('users', { id: req.user.id });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (user.email_verified) {
      return res.status(400).json({ error: 'Email already verified' });
    }
    
    // Generate new verification token
    const verificationToken = authConfig.generateVerificationToken();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    
    await database.update('users', user.id, {
      verification_token: verificationToken,
      verification_expires: verificationExpires
    });
    
    // Send verification email
    await authConfig.sendVerificationEmail(user.email, verificationToken);
    
    res.json({
      success: true,
      message: 'Verification email sent'
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/request-password-reset
 * @desc Request password reset
 * @access Public
 */
router.post('/request-password-reset', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    const result = await authConfig.requestPasswordReset(email);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('Request password reset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password with token
 * @access Public
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    
    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' });
    }
    
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    
    const result = await authConfig.resetPassword(token, password);
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }
    
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/logout
 * @desc Logout user (client-side operation)
 * @access Private
 */
router.post('/logout', authConfig.authenticateJWT, (req, res) => {
  // JWT is stateless, so logout is handled client-side
  // This endpoint just confirms the user was authenticated
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

/**
 * @route GET /api/auth/check-username
 * @desc Check if username is available
 * @access Public
 */
router.get('/check-username/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    if (!username || username.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }
    
    const user = await database.findOne('users', { username });
    
    res.json({
      available: !user,
      username
    });
  } catch (error) {
    console.error('Check username error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route PUT /api/auth/profile
 * @desc Update user profile
 * @access Private
 */
router.put('/profile', authConfig.authenticateJWT, async (req, res) => {
  try {
    const { username, avatar_url } = req.body;
    const updates = {};
    
    if (username) {
      if (username.length < 3) {
        return res.status(400).json({ error: 'Username must be at least 3 characters' });
      }
      
      // Check if username is taken
      const existingUser = await database.findOne('users', { username });
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({ error: 'Username already taken' });
      }
      
      updates.username = username;
    }
    
    if (avatar_url) {
      updates.avatar_url = avatar_url;
    }
    
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }
    
    const updatedUser = await database.update('users', req.user.id, updates);
    
    // Remove sensitive information
    const { password_hash, verification_token, verification_expires, reset_token, reset_expires, ...safeUser } = updatedUser;
    
    // Generate new JWT if username changed
    let newToken = null;
    if (username) {
      newToken = authConfig.generateJWT(updatedUser);
    }
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: safeUser,
      token: newToken
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;