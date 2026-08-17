import express from 'express';
import { getTeachers, getTeacherById, getMyTeacherProfile, createTeacher, updateTeacher } from '../controllers/teacherController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getTeachers);
router.get('/me', protect, getMyTeacherProfile);
router.get('/:id', protect, getTeacherById);
router.post('/', protect, authorize('admin'), createTeacher);
router.put('/:id', protect, authorize('admin', 'staff'), updateTeacher);

export default router;
