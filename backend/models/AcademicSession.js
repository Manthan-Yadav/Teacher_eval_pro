import mongoose from 'mongoose';

const academicSessionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'past', 'upcoming'], default: 'active' },
  },
  { timestamps: true }
);

export const AcademicSession = mongoose.model('AcademicSession', academicSessionSchema);
