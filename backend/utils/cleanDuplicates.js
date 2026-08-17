import { Evaluation } from '../models/Evaluation.js';
import { EvaluationResponse } from '../models/EvaluationResponse.js';

export async function cleanupDuplicateEvaluations() {
  try {
    // Sort so submitted evaluations come first, then newest drafts
    const all = await Evaluation.find().sort({ status: -1, createdAt: -1 });
    const seen = new Set();
    const toDelete = [];

    for (const ev of all) {
      const key = `${ev.teacherId.toString()}_${ev.sessionId.toString()}`;
      if (seen.has(key)) {
        toDelete.push(ev._id);
      } else {
        seen.add(key);
      }
    }

    if (toDelete.length > 0) {
      await EvaluationResponse.deleteMany({ evaluationId: { $in: toDelete } });
      await Evaluation.deleteMany({ _id: { $in: toDelete } });
      console.log(`[Cleanup] Removed ${toDelete.length} duplicate evaluation records.`);
    }
  } catch (err) {
    console.error('[Cleanup Error]:', err);
  }
}
