import express from 'express';
import { getSessions, createSession } from '../controllers/sessionController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getSessions);
router.post('/', protect, authorize('admin'), createSession);

export default router;
