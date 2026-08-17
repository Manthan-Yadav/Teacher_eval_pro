import { User } from '../models/User.js';
import { Teacher } from '../models/Teacher.js';
import { Evaluation } from '../models/Evaluation.js';
import { ensureTeacherProfile } from '../utils/ensureTeacher.js';

export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getEvaluators = async (req, res) => {
  try {
    const evaluators = await User.find({ role: 'evaluator' }).select('-password');
    res.json(evaluators);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.role = role;
    await user.save();

    if (role === 'teacher') {
      await ensureTeacherProfile(user._id);
      await Teacher.findOneAndUpdate({ userId: user._id }, { status: 'active' });
    } else {
      const teacherDoc = await Teacher.findOne({ userId: user._id });
      if (teacherDoc) {
        teacherDoc.status = 'inactive';
        await teacherDoc.save();
        await Evaluation.deleteMany({ teacherId: teacherDoc._id, status: 'draft' });
      }
    }

    res.json({ message: 'User role updated successfully', user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.name) user.name = req.body.name;
    if (req.body.phone) user.phone = req.body.phone;

    await user.save();
    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
