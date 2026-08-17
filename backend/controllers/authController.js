import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ensureTeacherProfile } from '../utils/ensureTeacher.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'teacher_eval_pro_secret_key_2026_super_secure', {
    expiresIn: '30d',
  });
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const userExists = await User.findOne({ email: cleanEmail });

    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists. Please sign in.' });
    }

    const assignedRole = role || 'teacher';
    const user = await User.create({
      name,
      email: cleanEmail,
      password,
      role: assignedRole,
    });

    if (user) {
      if (assignedRole === 'teacher') {
        await ensureTeacherProfile(user._id);
      }

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (user && (await user.matchPassword(password))) {
      if (user.role === 'teacher') {
        await ensureTeacherProfile(user._id);
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user && user.role === 'teacher') {
      await ensureTeacherProfile(user._id);
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
