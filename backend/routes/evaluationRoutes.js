import express from 'express';
import {
  getMyEvaluations,
  getEvaluationById,
  saveDraft,
  submitEvaluation,
  assignEvaluation,
  deleteEvaluation,
} from '../controllers/evaluationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/mine', protect, getMyEvaluations);
router.get('/:id', protect, getEvaluationById);
router.post('/save-draft', protect, authorize('evaluator'), saveDraft);
router.post('/submit', protect, authorize('evaluator'), submitEvaluation);
router.post('/assign', protect, authorize('admin', 'staff'), assignEvaluation);
router.delete('/:id', protect, authorize('admin'), deleteEvaluation);

export default router;
