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
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists with that email' });
    }

    const assignedRole = role || 'teacher';
    const user = await User.create({
      name,
      email,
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
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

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
    res.status(500).json({ message: error.message });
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
