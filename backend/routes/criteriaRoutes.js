import express from 'express';
import { getCriteria, getActiveCriteria, createCriteria, updateCriteria, deleteCriteria } from '../controllers/criteriaController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getCriteria);
router.get('/active', protect, getActiveCriteria);
router.post('/', protect, authorize('admin'), createCriteria);
router.put('/:id', protect, authorize('admin'), updateCriteria);
router.delete('/:id', protect, authorize('admin'), deleteCriteria);

export default router;
