import { Evaluation } from '../models/Evaluation.js';
import { EvaluationResponse } from '../models/EvaluationResponse.js';
import { EvaluationCriteria } from '../models/EvaluationCriteria.js';
import { Teacher } from '../models/Teacher.js';
import { User } from '../models/User.js';
import { AcademicSession } from '../models/AcademicSession.js';
import { Notification } from '../models/Notification.js';
import { computePerformance } from '../utils/performance.js';
import { ensureTeacherProfile } from '../utils/ensureTeacher.js';

export const getMyEvaluations = async (req, res) => {
  try {
    const user = req.user;
    let filter = {};

    if (user.role === 'evaluator') {
      // Ensure all teacher users have Teacher profile & assigned to an evaluator cleanly
      const teacherUsers = await User.find({ role: 'teacher' });
      for (const tu of teacherUsers) {
        await ensureTeacherProfile(tu._id);
      }
      filter.evaluatorId = user._id;
    } else if (user.role === 'teacher') {
      const teacher = await Teacher.findOne({ userId: user._id });
      if (teacher) {
        filter.teacherId = teacher._id;
      } else {
        return res.json([]);
      }
    }

    const evaluations = await Evaluation.find(filter)
      .populate({
        path: 'teacherId',
        populate: [
          { path: 'userId', select: 'name email image' },
          { path: 'departmentId', select: 'name code' }
        ]
      })
      .populate('evaluatorId', 'name email')
      .populate('sessionId', 'name status')
      .sort({ createdAt: -1 });

    const formatted = evaluations.map((e) => {
      const teacherObj = e.teacherId || {};
      const teacherUser = teacherObj.userId || {};
      const deptObj = teacherObj.departmentId || {};
      const now = new Date();

      return {
        _id: e._id,
        createdAt: e.createdAt,
        teacherId: teacherObj._id,
        teacherName: teacherUser.name || 'Unknown teacher',
        employeeId: teacherObj.employeeId,
        departmentName: deptObj.name,
        designation: teacherObj.designation,
        evaluatorId: e.evaluatorId?._id,
        evaluatorName: e.evaluatorId?.name || 'Unknown evaluator',
        sessionId: e.sessionId?._id,
        sessionName: e.sessionId?.name || '—',
        status: e.status,
        percentage: e.percentage,
        rating: e.rating,
        deadline: e.deadline,
        submittedAt: e.submittedAt,
        overdue: e.status === 'draft' && e.deadline && new Date(e.deadline) < now,
      };
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getEvaluationById = async (req, res) => {
  try {
    const user = req.user;
    const evaluation = await Evaluation.findById(req.params.id)
      .populate({
        path: 'teacherId',
        populate: [
          { path: 'userId', select: 'name email image phone' },
          { path: 'departmentId', select: 'name code' }
        ]
      })
      .populate('evaluatorId', 'name email')
      .populate('sessionId', 'name status');

    if (!evaluation) return res.status(404).json({ message: 'Evaluation record not found' });

    const teacherObj = evaluation.teacherId || {};
    const teacherUser = teacherObj.userId || {};
    const deptObj = teacherObj.departmentId || {};

    const isEvaluator = evaluation.evaluatorId?._id?.toString() === user._id.toString();
    const isTeacher = teacherUser._id?.toString() === user._id.toString();
    const isAdminStaff = user.role === 'admin' || user.role === 'staff';

    if (!isEvaluator && !isTeacher && !isAdminStaff) {
      return res.status(403).json({ message: 'Access denied to this evaluation report' });
    }

    const responses = await EvaluationResponse.find({ evaluationId: evaluation._id });

    res.json({
      _id: evaluation._id,
      status: evaluation.status,
      totalScore: evaluation.totalScore,
      percentage: evaluation.percentage,
      rating: evaluation.rating,
      comments: evaluation.comments,
      deadline: evaluation.deadline,
      submittedAt: evaluation.submittedAt,
      teacher: {
        _id: teacherObj._id,
        employeeId: teacherObj.employeeId,
        designation: teacherObj.designation,
        qualification: teacherObj.qualification,
        experience: teacherObj.experience,
        specialization: teacherObj.specialization,
        departmentName: deptObj.name,
        user: {
          name: teacherUser.name,
          email: teacherUser.email,
          image: teacherUser.image,
        }
      },
      evaluator: evaluation.evaluatorId,
      session: evaluation.sessionId,
      responses,
      canEdit: isEvaluator && evaluation.status === 'draft',
      isTeacherView: isTeacher,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveDraft = async (req, res) => {
  try {
    const { evaluationId, responses, comments } = req.body;
    const user = req.user;

    const evaluation = await Evaluation.findById(evaluationId);
    if (!evaluation) return res.status(404).json({ message: 'Evaluation not found' });

    if (evaluation.evaluatorId.toString() !== user._id.toString()) {
      return res.status(403).json({ message: 'Only assigned evaluator can edit draft' });
    }
    if (evaluation.status !== 'draft') {
      return res.status(400).json({ message: 'Submitted evaluation is locked' });
    }

    // Replace responses
    await EvaluationResponse.deleteMany({ evaluationId });
    if (responses && responses.length > 0) {
      const docs = responses.map((r) => ({
        evaluationId,
        criteriaId: r.criteriaId,
        score: Math.max(1, Math.min(5, Math.round(r.score))),
        comment: r.comment?.trim() || undefined,
      }));
      await EvaluationResponse.insertMany(docs);
    }

    if (comments !== undefined) {
      evaluation.comments = comments.trim();
      await evaluation.save();
    }

    res.json({ success: true, message: 'Draft saved successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitEvaluation = async (req, res) => {
  try {
    const { evaluationId, responses, comments } = req.body;
    const user = req.user;

    const evaluation = await Evaluation.findById(evaluationId);
    if (!evaluation) return res.status(404).json({ message: 'Evaluation not found' });

    if (evaluation.evaluatorId.toString() !== user._id.toString()) {
      return res.status(403).json({ message: 'Only assigned evaluator can submit' });
    }
    if (evaluation.status !== 'draft') {
      return res.status(400).json({ message: 'Evaluation is already submitted and locked' });
    }

    const activeCriteria = await EvaluationCriteria.find({ status: 'active' });

    for (const r of responses) {
      if (r.score < 1 || r.score > 5) {
        return res.status(400).json({ message: 'Scores must be whole numbers between 1 and 5' });
      }
    }

    const scoredSet = new Set(responses.map((r) => r.criteriaId.toString()));
    const missing = activeCriteria.filter((c) => !scoredSet.has(c._id.toString()));
    if (missing.length > 0) {
      return res.status(400).json({
        message: `Please score every criterion before submitting. Missing: ${missing.map((c) => c.name).join(', ')}`
      });
    }

    // Save responses
    await EvaluationResponse.deleteMany({ evaluationId });
    const docs = responses.map((r) => ({
      evaluationId,
      criteriaId: r.criteriaId,
      score: Math.max(1, Math.min(5, Math.round(r.score))),
      comment: r.comment?.trim() || undefined,
    }));
    await EvaluationResponse.insertMany(docs);

    // Calculate score
    const result = computePerformance(activeCriteria, responses);

    evaluation.status = 'submitted';
    evaluation.totalScore = result.totalScore;
    evaluation.percentage = result.percentage;
    evaluation.rating = result.rating;
    evaluation.comments = comments?.trim() || undefined;
    evaluation.submittedAt = new Date();
    await evaluation.save();

    // Create notification for teacher
    const teacher = await Teacher.findById(evaluation.teacherId);
    if (teacher) {
      const session = await AcademicSession.findById(evaluation.sessionId);
      await Notification.create({
        userId: teacher.userId,
        title: 'Your performance evaluation is available',
        message: `${user.name} submitted your performance evaluation${session ? ` for ${session.name}` : ''}. Your report is ready to review.`,
        type: 'report',
        read: false,
      });
    }

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const assignEvaluation = async (req, res) => {
  try {
    const { teacherId, evaluatorId, sessionId, deadline } = req.body;

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    const evaluator = await User.findById(evaluatorId);
    if (!evaluator) return res.status(404).json({ message: 'Evaluator not found' });
    const session = await AcademicSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Academic session not found' });

    if (evaluator.role !== 'evaluator') {
      return res.status(400).json({ message: 'Selected user does not have the evaluator role' });
    }

    // Prevent duplicate assignment in same session
    let evaluation = await Evaluation.findOne({ teacherId, sessionId });
    if (evaluation) {
      // Reassign to new evaluator / update deadline
      evaluation.evaluatorId = evaluatorId;
      if (deadline) {
        evaluation.deadline = new Date(deadline);
      }
      await evaluation.save();
      return res.json({ success: true, message: 'Updated evaluation assignment', evaluationId: evaluation._id });
    }

    evaluation = await Evaluation.create({
      teacherId,
      evaluatorId,
      sessionId,
      status: 'draft',
      deadline: deadline ? new Date(deadline) : undefined,
    });

    const teacherUser = await User.findById(teacher.userId);
    await Notification.create({
      userId: evaluatorId,
      title: 'New evaluation assigned',
      message: `You have been assigned to evaluate ${teacherUser?.name || 'a teacher'} for ${session.name}.`,
      type: 'evaluation',
      read: false,
    });

    res.status(201).json({ success: true, evaluationId: evaluation._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteEvaluation = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);
    if (!evaluation) return res.status(404).json({ message: 'Evaluation not found' });

    await EvaluationResponse.deleteMany({ evaluationId: evaluation._id });
    await evaluation.deleteOne();

    res.json({ success: true, message: 'Evaluation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
