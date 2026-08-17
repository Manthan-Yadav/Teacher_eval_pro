import mongoose from 'mongoose';

const evaluationResponseSchema = new mongoose.Schema(
  {
    evaluationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Evaluation', required: true },
    criteriaId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvaluationCriteria', required: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
  },
  { timestamps: true }
);

export const EvaluationResponse = mongoose.model('EvaluationResponse', evaluationResponseSchema);
