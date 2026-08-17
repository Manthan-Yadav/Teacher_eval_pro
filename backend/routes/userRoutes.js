import express from 'express';
import { getUsers, getEvaluators, updateUserRole, updateProfile } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('admin', 'staff'), getUsers);
router.get('/evaluators', protect, authorize('admin', 'staff'), getEvaluators);
router.put('/profile', protect, updateProfile);
router.patch('/:id/role', protect, authorize('admin'), updateUserRole);

export default router;
