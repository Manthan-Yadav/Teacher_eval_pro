import { Evaluation } from '../models/Evaluation.js';
import { EvaluationResponse } from '../models/EvaluationResponse.js';
import { EvaluationCriteria } from '../models/EvaluationCriteria.js';
import { Teacher } from '../models/Teacher.js';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { AcademicSession } from '../models/AcademicSession.js';
import { ensureTeacherProfile } from '../utils/ensureTeacher.js';

export const getDashboardStats = async (req, res) => {
  try {
    const user = req.user;

    if (user.role === 'admin' || user.role === 'staff') {
      const totalTeachers = await Teacher.countDocuments({ status: 'active' });
      const totalDepartments = await Department.countDocuments({ status: 'active' });
      const totalEvaluations = await Evaluation.countDocuments();
      const completedEvaluations = await Evaluation.countDocuments({ status: 'submitted' });
      const pendingEvaluations = await Evaluation.countDocuments({ status: 'draft' });

      const allSubmitted = await Evaluation.find({ status: 'submitted' });
      const avgScore =
        allSubmitted.length > 0
          ? Math.round(
              (allSubmitted.reduce((acc, curr) => acc + (curr.percentage || 0), 0) /
                allSubmitted.length) *
                10
            ) / 10
          : 0;

      return res.json({
        role: user.role,
        totalTeachers,
        totalDepartments,
        totalEvaluations,
        completedEvaluations,
        pendingEvaluations,
        averageScore: avgScore,
      });
    }

    if (user.role === 'evaluator') {
      // Ensure all teacher users have Teacher profile & assigned to an evaluator cleanly
      const teacherUsers = await User.find({ role: 'teacher' });
      for (const tu of teacherUsers) {
        await ensureTeacherProfile(tu._id);
      }

      const evaluations = await Evaluation.find({ evaluatorId: user._id })
        .populate({
          path: 'teacherId',
          populate: [
            { path: 'userId', select: 'name email image' },
            { path: 'departmentId', select: 'name code' },
          ],
        })
        .populate('sessionId', 'name status');

      const totalAssigned = evaluations.length;
      const completed = evaluations.filter((e) => e.status === 'submitted').length;
      const pending = evaluations.filter((e) => e.status === 'draft').length;
      const overdue = evaluations.filter(
        (e) => e.status === 'draft' && e.deadline && new Date(e.deadline) < new Date()
      ).length;

      return res.json({
        role: 'evaluator',
        totalAssigned,
        completed,
        pending,
        overdue,
        assignedEvaluations: evaluations.map((e) => {
          const t = e.teacherId || {};
          const u = t.userId || {};
          const d = t.departmentId || {};
          return {
            _id: e._id,
            teacherName: u.name || 'Unknown teacher',
            employeeId: t.employeeId,
            departmentName: d.name,
            sessionName: e.sessionId?.name,
            status: e.status,
            deadline: e.deadline,
            percentage: e.percentage,
            rating: e.rating,
          };
        }),
      });
    }

    if (user.role === 'teacher') {
      let teacher = await Teacher.findOne({ userId: user._id });
      if (!teacher) {
        await ensureTeacherProfile(user._id);
        teacher = await Teacher.findOne({ userId: user._id });
      }

      if (!teacher) {
        return res.json({ role: 'teacher', hasProfile: false });
      }

      const evaluations = await Evaluation.find({ teacherId: teacher._id, status: 'submitted' })
        .populate('sessionId', 'name startDate')
        .sort({ submittedAt: -1 });

      const latestEvaluation = evaluations[0];
      let categoryBreakdown = [];

      if (latestEvaluation) {
        const activeCriteria = await EvaluationCriteria.find({ status: 'active' });
        const responses = await EvaluationResponse.find({ evaluationId: latestEvaluation._id });

        categoryBreakdown = activeCriteria.map((c) => {
          const resp = responses.find((r) => r.criteriaId.toString() === c._id.toString());
          const score = resp?.score || 0;
          const percent = c.maximumScore > 0 ? (score / c.maximumScore) * 100 : 0;
          return {
            name: c.name,
            category: c.category,
            score,
            maximumScore: c.maximumScore,
            weightage: c.weightage,
            categoryPercent: Math.round(percent * 10) / 10,
          };
        });
      }

      const trend = evaluations.map((e) => ({
        sessionName: e.sessionId?.name || 'Session',
        percentage: e.percentage || 0,
        rating: e.rating || '—',
        submittedAt: e.submittedAt,
      })).reverse();

      return res.json({
        role: 'teacher',
        hasProfile: true,
        currentScore: latestEvaluation?.percentage || 0,
        currentRating: latestEvaluation?.rating || 'No Evaluation',
        totalEvaluations: evaluations.length,
        categoryBreakdown,
        trend,
      });
    }

    res.json({ role: user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
