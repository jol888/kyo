const express = require('express');
const passport = require('passport');
const router = express.Router();
const authConfig = require('../config/auth-simple');
const database = require('../config/database');

/**
 * @route GET /api/auth/github
 * @desc Authenticate with GitHub
 * @access Public
 */
router.get('/github', passport.authenticate('github'));

/**
 * @route GET /auth/github/callback
 * @desc GitHub OAuth callback (without /api prefix for Docker Nginx proxy)
 * @access Public
 */
router.get('/github/callback', 
  passport.authenticate('github', { 
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=auth_failed`,
    session: false 
  }),
  async (req, res) => {
    console.log('GitHub callback hit');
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
 * @route GET /api/auth/github/callback
 * @desc GitHub OAuth callback (with /api prefix)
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
    const { verification_token, verification_expires, reset_token, reset_expires, ...safeUser } = user;
    
    res.json({
      user: safeUser,
      permissions: {
        can_create_project: true, // GitHub用户自动有权限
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
    const { verification_token, verification_expires, reset_token, reset_expires, ...safeUser } = updatedUser;
    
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