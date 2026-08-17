import mongoose from 'mongoose';

const evaluationCriteriaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    category: { type: String, required: true },
    maximumScore: { type: Number, default: 5 },
    weightage: { type: Number, required: true }, // percentage out of 100
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const EvaluationCriteria = mongoose.model('EvaluationCriteria', evaluationCriteriaSchema);
