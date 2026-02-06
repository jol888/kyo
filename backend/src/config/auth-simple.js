const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const jwt = require('jsonwebtoken');
const database = require('./database');

class AuthConfig {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production';
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
  }

  initPassport() {
    // GitHub OAuth Strategy
    passport.use(new GitHubStrategy({
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
      scope: ['user:email', 'read:user']
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        // Extract profile information
        const { id, username, displayName, photos, emails } = profile;
        
        // Get primary email
        const primaryEmail = emails && emails.length > 0 
          ? emails.find(email => email.primary)?.value || emails[0].value
          : null;
        
        if (!primaryEmail) {
          return done(new Error('No email found in GitHub profile'));
        }
        
        // Check if user exists
        let user = await database.findOne('users', { github_id: id });
        
        if (!user) {
          // Check if email already exists
          const existingUser = await database.findOne('users', { email: primaryEmail });
          if (existingUser) {
            return done(new Error('Email already registered with another account'));
          }
          
          // Create new user - GitHub邮箱自动视为已验证
          user = await database.insert('users', {
            github_id: id,
            email: primaryEmail,
            username: username || displayName || primaryEmail.split('@')[0],
            avatar_url: photos && photos.length > 0 ? photos[0].value : null,
            email_verified: true, // GitHub邮箱自动验证
            last_login: new Date()
          });
          
          console.log(`New user created: ${user.username} (${primaryEmail})`);
        } else {
          // Update last login
          await database.update('users', user.id, {
            last_login: new Date(),
            avatar_url: photos && photos.length > 0 ? photos[0].value : user.avatar_url
          });
        }
        
        return done(null, user);
      } catch (error) {
        console.error('GitHub OAuth error:', error);
        return done(error);
      }
    }));
    
    // Serialize user
    passport.serializeUser((user, done) => {
      done(null, user.id);
    });
    
    // Deserialize user
    passport.deserializeUser(async (id, done) => {
      try {
        const user = await database.findOne('users', { id });
        done(null, user);
      } catch (error) {
        done(error);
      }
    });
    
    console.log('✅ Passport initialized with GitHub strategy');
  }

  generateJWT(user) {
    const payload = {
      id: user.id,
      email: user.email,
      username: user.username,
      email_verified: user.email_verified,
      is_admin: user.is_admin || false
    };
    
    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn
    });
  }

  verifyJWT = (token) => {
    try {
      return jwt.verify(token, this.jwtSecret);
    } catch (error) {
      return null;
    }
  }

  // Middleware to check if user is authenticated (使用箭头函数绑定this)
  authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.split(' ')[1]; // Bearer <token>
    
    if (!token) {
      return res.status(401).json({ error: 'Malformed token' });
    }
    
    const decoded = this.verifyJWT(token);
    
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    
    req.user = decoded;
    next();
  }

  // Middleware to check if email is verified (现在总是返回true，因为GitHub邮箱自动验证)
  requireVerifiedEmail = (req, res, next) => {
    // GitHub邮箱自动验证，所以总是通过
    next();
  }

  // Middleware to check if user is admin
  requireAdmin = (req, res, next) => {
    if (!req.user.is_admin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  }
}

// Create singleton instance
const authConfig = new AuthConfig();

module.exports = authConfig;