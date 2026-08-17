import { Teacher } from '../models/Teacher.js';
import { Department } from '../models/Department.js';
import { User } from '../models/User.js';
import { AcademicSession } from '../models/AcademicSession.js';
import { Evaluation } from '../models/Evaluation.js';

export async function ensureTeacherProfile(userId) {
  try {
    let teacher = await Teacher.findOne({ userId });

    if (!teacher) {
      const dept = await Department.findOne();
      let employeeId = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

      let attempts = 0;
      while ((await Teacher.findOne({ employeeId })) && attempts < 10) {
        employeeId = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
        attempts++;
      }

      teacher = await Teacher.create({
        userId,
        employeeId,
        departmentId: dept ? dept._id : undefined,
        designation: 'Faculty Member',
        status: 'active',
      });
    }

    // Assign to a SINGLE evaluator for the active session if no evaluation exists yet for this teacher
    const activeSession = await AcademicSession.findOne({ status: 'active' });
    if (activeSession) {
      const existing = await Evaluation.findOne({
        teacherId: teacher._id,
        sessionId: activeSession._id,
      });

      if (!existing) {
        // Find evaluator with fewest assigned evaluations in this session for balanced workload
        const evaluators = await User.find({ role: 'evaluator' });
        if (evaluators.length > 0) {
          let selectedEvaluator = evaluators[0];
          let minCount = Infinity;

          for (const ev of evaluators) {
            const count = await Evaluation.countDocuments({
              evaluatorId: ev._id,
              sessionId: activeSession._id,
            });
            if (count < minCount) {
              minCount = count;
              selectedEvaluator = ev;
            }
          }

          await Evaluation.create({
            teacherId: teacher._id,
            evaluatorId: selectedEvaluator._id,
            sessionId: activeSession._id,
            status: 'draft',
          });
        }
      }
    }

    return teacher;
  } catch (error) {
    console.error('Error ensuring teacher profile:', error);
    return null;
  }
}
