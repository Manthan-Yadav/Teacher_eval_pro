import mongoose from 'mongoose';

const evaluationSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    evaluatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicSession', required: true },
    status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
    totalScore: { type: Number },
    percentage: { type: Number },
    rating: { type: String },
    comments: { type: String },
    deadline: { type: Date },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);

export const Evaluation = mongoose.model('Evaluation', evaluationSchema);
