import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';
import { JWT_SECRET, AuthenticatedRequest } from '../middleware/auth.js';
import { AdminUser, AuthPayload } from '../types/index.js';

export function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email) as AdminUser | undefined;

  if (!admin || !admin.password_hash) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const passwordMatch = bcrypt.compareSync(password, admin.password_hash);
  if (!passwordMatch) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const payload: AuthPayload = {
    userId: admin.id,
    email: admin.email,
    role: admin.role,
    username: admin.username
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

  return res.json({
    message: 'Authentication successful',
    token,
    user: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role
    }
  });
}

export function getCurrentUser(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }

  const admin = db.prepare('SELECT id, username, email, role, created_at FROM admins WHERE id = ?').get(req.user.userId) as AdminUser | undefined;

  if (!admin) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({ user: admin });
}

export function logout(_req: Request, res: Response) {
  return res.json({ message: 'Logged out successfully.' });
}

