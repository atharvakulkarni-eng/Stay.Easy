import { Router, Response } from 'express';
import crypto from 'crypto';
import { db, hashPassword, verifyPassword, createToken, StoredUser } from '../db.ts';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.ts';

export const authRouter = Router();

// Register new user (student or owner)
authRouter.post('/register', (req, res: Response) => {
  try {
    const { name, email, mobile, password, role, college } = req.body;

    if (!name || !email || !password || !role) {
      res.status(400).json({ message: 'Name, email, password and account type are required.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: 'Password must be at least 6 characters long.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.findUserByEmail(normalizedEmail);
    if (existing) {
      res.status(409).json({ message: 'An account with this email address already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const userId = `user-${role}-${crypto.randomUUID().slice(0, 8)}`;

    const newUser: StoredUser = {
      id: userId,
      name: name.trim(),
      email: normalizedEmail,
      mobile: mobile?.trim() || '',
      role: role === 'owner' ? 'owner' : 'student',
      college: college?.trim() || '',
      passwordHash: hash,
      salt: salt,
      savedPropertyIds: [],
      createdAt: new Date().toISOString(),
    };

    db.createUser(newUser);
    const token = createToken(newUser.id, newUser.role);

    const { passwordHash, salt: _, ...safeUser } = newUser;
    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: safeUser,
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Failed to complete registration. Please try again.' });
  }
});

// Login
authRouter.post('/login', (req, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db.findUserByEmail(normalizedEmail);
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    const isValid = verifyPassword(password, user.passwordHash, user.salt);
    if (!isValid) {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    const token = createToken(user.id, user.role);
    const { passwordHash, salt, ...safeUser } = user;

    res.json({
      message: 'Sign in successful!',
      token,
      user: safeUser,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Failed to sign in. Please try again.' });
  }
});

// Current authenticated user info
authRouter.get('/me', authenticate, (req: AuthenticatedRequest, res: Response) => {
  const user = db.findUserById(req.user!.id);
  if (!user) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }
  const { passwordHash, salt, ...safeUser } = user;
  res.json({ user: safeUser });
});

// Update Profile
authRouter.put('/profile', authenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, mobile, college } = req.body;
    const updated = db.updateUser(req.user!.id, {
      ...(name && { name: name.trim() }),
      ...(mobile !== undefined && { mobile: mobile.trim() }),
      ...(college !== undefined && { college: college.trim() }),
    });

    if (!updated) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    const { passwordHash, salt, ...safeUser } = updated;
    res.json({ message: 'Profile updated successfully.', user: safeUser });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

// Toggle bookmark/save property
authRouter.post('/toggle-save', authenticate, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { propertyId } = req.body;
    if (!propertyId) {
      res.status(400).json({ message: 'Property ID is required.' });
      return;
    }

    const savedIds = db.toggleSavedProperty(req.user!.id, propertyId);
    const isSaved = savedIds.includes(propertyId);

    res.json({
      isSaved,
      savedPropertyIds: savedIds,
      message: isSaved ? 'Property saved to your shortlist!' : 'Property removed from shortlist.',
    });
  } catch (err) {
    console.error('Toggle save error:', err);
    res.status(500).json({ message: 'Failed to update saved properties.' });
  }
});
