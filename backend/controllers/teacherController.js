import { Teacher } from '../models/Teacher.js';
import { User } from '../models/User.js';
import { ensureTeacherProfile } from '../utils/ensureTeacher.js';

export const getTeachers = async (req, res) => {
  try {
    // Ensure all users with role 'teacher' have a Teacher profile document
    const teacherUsers = await User.find({ role: 'teacher' });
    for (const u of teacherUsers) {
      await ensureTeacherProfile(u._id);
    }

    const teachers = await Teacher.find()
      .populate('userId', 'name email image role phone')
      .populate('departmentId', 'name code')
      .sort({ createdAt: -1 });

    // Filter out teachers whose user role is no longer 'teacher' or whose status is inactive
    const activeTeachers = teachers.filter(
      (t) => t.userId && t.userId.role === 'teacher' && t.status === 'active'
    );

    res.json(activeTeachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('userId', 'name email image role phone')
      .populate('departmentId', 'name code description');

    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyTeacherProfile = async (req, res) => {
  try {
    let teacher = await Teacher.findOne({ userId: req.user._id })
      .populate('userId', 'name email image role phone')
      .populate('departmentId', 'name code description');

    if (!teacher && req.user.role === 'teacher') {
      await ensureTeacherProfile(req.user._id);
      teacher = await Teacher.findOne({ userId: req.user._id })
        .populate('userId', 'name email image role phone')
        .populate('departmentId', 'name code description');
    }

    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTeacher = async (req, res) => {
  try {
    const { userId, employeeId, departmentId, designation, qualification, joiningDate, experience, specialization } = req.body;

    const existingEmp = await Teacher.findOne({ employeeId });
    if (existingEmp) return res.status(400).json({ message: 'Employee ID already in use' });

    const teacher = await Teacher.create({
      userId,
      employeeId,
      departmentId,
      designation,
      qualification,
      joiningDate: joiningDate ? new Date(joiningDate) : undefined,
      experience,
      specialization,
      status: 'active',
    });

    // Ensure the user account role is set to 'teacher'
    await User.findByIdAndUpdate(userId, { role: 'teacher' });

    res.status(201).json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const { departmentId, designation, qualification, experience, specialization, status, employeeId } = req.body;
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });

    if (departmentId) teacher.departmentId = departmentId;
    if (designation) teacher.designation = designation;
    if (qualification !== undefined) teacher.qualification = qualification;
    if (experience !== undefined) teacher.experience = experience;
    if (specialization !== undefined) teacher.specialization = specialization;
    if (status) teacher.status = status;
    if (employeeId) teacher.employeeId = employeeId;

    await teacher.save();

    const updated = await Teacher.findById(teacher._id)
      .populate('userId', 'name email image role phone')
      .populate('departmentId', 'name code');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
