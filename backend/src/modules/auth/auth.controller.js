import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../../models/User.js';
import { AppError } from '../../middleware/errorHandler.js';

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('Server authentication configuration is missing.', 500);
  }
  return jwt.sign({ sub: userId.toString() }, secret, { expiresIn: '7d' });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, bio = '' } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, {
        email: 'An account with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      bio,
    });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: user.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(user._id);
    return res.status(200).json({ token, user: user.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function getCurrentUser(req, res) {
  return res.status(200).json({ user: req.user });
}
