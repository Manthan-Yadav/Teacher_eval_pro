import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { AcademicSession } from '../models/AcademicSession.js';
import { EvaluationCriteria } from '../models/EvaluationCriteria.js';
import { Teacher } from '../models/Teacher.js';
import { Evaluation } from '../models/Evaluation.js';
import { EvaluationResponse } from '../models/EvaluationResponse.js';
import { Notification } from '../models/Notification.js';
import { computePerformance } from '../utils/performance.js';

const DEMO_PASSWORD = 'Password123!';
const DAY = 24 * 60 * 60 * 1000;

export async function runSeed() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/teacher_eval';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri);
    }

    const existingDepts = await Department.countDocuments();
    if (existingDepts > 0) {
      console.log('[Seed] Database already contains data. Skipping.');
      return { seeded: false, message: 'Database already contains data' };
    }

    console.log('[Seed] Seeding Indian demo data into MongoDB...');

    // Clear any partial collections and drop legacy indexes (e.g. phoneNo_1)
    try { await User.collection.dropIndexes(); } catch (e) {}
    try { await Teacher.collection.dropIndexes(); } catch (e) {}
    try { await Department.collection.dropIndexes(); } catch (e) {}
    try { await EvaluationCriteria.collection.dropIndexes(); } catch (e) {}

    await User.deleteMany({});
    await Department.deleteMany({});
    await AcademicSession.deleteMany({});
    await EvaluationCriteria.deleteMany({});
    await Teacher.deleteMany({});
    await Evaluation.deleteMany({});
    await EvaluationResponse.deleteMany({});
    await Notification.deleteMany({});

    await User.syncIndexes();
    await Teacher.syncIndexes();

    // ----- Departments -----
    const deptIds = {};
    const departments = [
      { name: 'Computer Science', code: 'CS', description: 'Algorithms, software engineering, and computing systems.' },
      { name: 'Mathematics', code: 'MATH', description: 'Pure and applied mathematics instruction and research.' },
      { name: 'Business Administration', code: 'BA', description: 'Management, finance, and business strategy.' },
    ];
    for (const d of departments) {
      const doc = await Department.create(d);
      deptIds[d.code] = doc._id;
    }

    // ----- Academic Sessions -----
    const fall = await AcademicSession.create({
      name: 'Fall Semester 2025',
      startDate: new Date(2025, 8, 1),
      endDate: new Date(2026, 0, 9),
      status: 'past',
    });
    const spring = await AcademicSession.create({
      name: 'Spring Semester 2026',
      startDate: new Date(2026, 0, 12),
      endDate: new Date(2026, 4, 29),
      status: 'active',
    });

    // ----- Criteria -----
    const criteriaSeed = [
      { name: 'Teaching Quality', category: 'Teaching', weightage: 20, description: 'Explains concepts clearly, uses appropriate teaching methods, and provides useful examples.' },
      { name: 'Subject Knowledge', category: 'Knowledge', weightage: 20, description: 'Demonstrates strong knowledge of the subject and answers student questions effectively.' },
      { name: 'Communication', category: 'Communication', weightage: 15, description: 'Communicates clearly and maintains professional communication.' },
      { name: 'Classroom Management', category: 'Management', weightage: 15, description: 'Maintains discipline and manages the classroom effectively.' },
      { name: 'Student Engagement', category: 'Engagement', weightage: 15, description: 'Encourages participation and uses interactive activities.' },
      { name: 'Professionalism', category: 'Professionalism', weightage: 15, description: 'Maintains punctuality and completes responsibilities on time.' },
    ];
    const criteriaDocs = [];
    for (let i = 0; i < criteriaSeed.length; i++) {
      const c = criteriaSeed[i];
      const doc = await EvaluationCriteria.create({
        ...c,
        maximumScore: 5,
        status: 'active',
        sortOrder: i + 1,
      });
      criteriaDocs.push(doc);
    }

    // ----- Users -----
    const adminUser = await User.create({
      name: 'Dr. Rajesh Sharma',
      email: 'admin@tprs.edu',
      password: DEMO_PASSWORD,
      role: 'admin',
    });

    const eval1User = await User.create({
      name: 'Amit Verma',
      email: 'evaluator1@tprs.edu',
      password: DEMO_PASSWORD,
      role: 'evaluator',
    });

    const eval2User = await User.create({
      name: 'Priya Sharma',
      email: 'evaluator2@tprs.edu',
      password: DEMO_PASSWORD,
      role: 'evaluator',
    });

    const staffUser = await User.create({
      name: 'Deepak Patel',
      email: 'staff@tprs.edu',
      password: DEMO_PASSWORD,
      role: 'staff',
    });

    // ----- Teachers -----
    const teacherSeedData = [
      { email: 'teacher1@tprs.edu', name: 'Rohan Mehta', employeeId: 'EMP-1001', dept: 'CS', designation: 'Senior Lecturer', qualification: 'M.Sc. Computer Science', joiningDate: new Date(2018, 7, 15), experience: 8, specialization: 'Software Engineering' },
      { email: 'teacher2@tprs.edu', name: 'Neha Kulkarni', employeeId: 'EMP-1002', dept: 'MATH', designation: 'Assistant Professor', qualification: 'Ph.D. Mathematics', joiningDate: new Date(2020, 1, 3), experience: 6, specialization: 'Applied Analysis' },
      { email: 'teacher3@tprs.edu', name: 'Vikramaditya Singh', employeeId: 'EMP-1003', dept: 'BA', designation: 'Lecturer', qualification: 'MBA', joiningDate: new Date(2021, 8, 20), experience: 5, specialization: 'Strategic Management' },
      { email: 'teacher4@tprs.edu', name: 'Ananya Iyer', employeeId: 'EMP-1004', dept: 'CS', designation: 'Associate Professor', qualification: 'Ph.D. Computer Science', joiningDate: new Date(2014, 2, 10), experience: 12, specialization: 'Artificial Intelligence' },
      { email: 'teacher5@tprs.edu', name: 'Suresh Kumar', employeeId: 'EMP-1005', dept: 'MATH', designation: 'Assistant Professor', qualification: 'M.Sc. Statistics', joiningDate: new Date(2019, 6, 1), experience: 7, specialization: 'Data Science' },
    ];

    const teacherDocs = [];
    for (const t of teacherSeedData) {
      const u = await User.create({
        name: t.name,
        email: t.email,
        password: DEMO_PASSWORD,
        role: 'teacher',
      });

      const teacher = await Teacher.create({
        userId: u._id,
        employeeId: t.employeeId,
        departmentId: deptIds[t.dept],
        designation: t.designation,
        qualification: t.qualification,
        joiningDate: t.joiningDate,
        experience: t.experience,
        specialization: t.specialization,
        status: 'active',
      });
      teacherDocs.push(teacher);
    }

    // Helper to create evaluation
    async function createEvalItem(args) {
      const teacher = teacherDocs[args.teacherIndex];
      const evaluation = await Evaluation.create({
        teacherId: teacher._id,
        evaluatorId: args.evaluatorId,
        sessionId: args.sessionId,
        status: args.status,
        deadline: args.deadline,
        comments: args.comments,
      });

      if (args.status === 'submitted' && args.scores) {
        const responses = criteriaDocs.map((c, i) => ({
          criteriaId: c._id,
          score: args.scores[i],
        }));

        for (const r of responses) {
          await EvaluationResponse.create({
            evaluationId: evaluation._id,
            criteriaId: r.criteriaId,
            score: r.score,
          });
        }

        const result = computePerformance(criteriaDocs, responses);
        evaluation.status = 'submitted';
        evaluation.totalScore = result.totalScore;
        evaluation.percentage = result.percentage;
        evaluation.rating = result.rating;
        evaluation.submittedAt = new Date(Date.now() - 5 * DAY);
        await evaluation.save();
      }

      return evaluation;
    }

    const now = Date.now();

    // Spring 2026 Submitted
    await createEvalItem({
      teacherIndex: 0,
      evaluatorId: eval1User._id,
      sessionId: spring._id,
      status: 'submitted',
      scores: [5, 4, 4, 5, 4, 5],
      comments: 'Rohan delivers exceptionally clear lectures and keeps the class engaged throughout. Strong command of the material and a well-managed classroom.',
    });

    await createEvalItem({
      teacherIndex: 1,
      evaluatorId: eval1User._id,
      sessionId: spring._id,
      status: 'submitted',
      scores: [4, 5, 4, 4, 3, 4],
      comments: 'Deep subject knowledge and excellent response to student questions. Could add more interactive elements to boost engagement.',
    });

    await createEvalItem({
      teacherIndex: 2,
      evaluatorId: eval2User._id,
      sessionId: spring._id,
      status: 'submitted',
      scores: [3, 4, 3, 4, 4, 3],
      comments: 'Reliable and organized. Communication is adequate but occasionally lacks structure; more explicit learning outcomes would help.',
    });

    // Spring 2026 Drafts
    await createEvalItem({
      teacherIndex: 3,
      evaluatorId: eval1User._id,
      sessionId: spring._id,
      status: 'draft',
      deadline: new Date(now + 7 * DAY),
    });

    await createEvalItem({
      teacherIndex: 4,
      evaluatorId: eval2User._id,
      sessionId: spring._id,
      status: 'draft',
      deadline: new Date(now + 10 * DAY),
    });

    // Fall 2025 Earlier Cycle Submitted
    await createEvalItem({
      teacherIndex: 0,
      evaluatorId: eval2User._id,
      sessionId: fall._id,
      status: 'submitted',
      scores: [4, 4, 3, 4, 4, 4],
      comments: 'Consistent performance; engagement improved over the semester.',
    });

    await createEvalItem({
      teacherIndex: 2,
      evaluatorId: eval1User._id,
      sessionId: fall._id,
      status: 'submitted',
      scores: [3, 3, 3, 4, 3, 4],
      comments: 'Solid improvement areas identified for next cycle.',
    });

    await createEvalItem({
      teacherIndex: 1,
      evaluatorId: eval2User._id,
      sessionId: fall._id,
      status: 'submitted',
      scores: [4, 5, 4, 3, 3, 4],
      comments: 'Excellent knowledge; focus on engagement strategies.',
    });

    // ----- Notifications -----
    await Notification.create({
      userId: eval1User._id,
      title: 'New evaluation assigned',
      message: 'You have been assigned to evaluate Ananya Iyer for Spring Semester 2026.',
      type: 'evaluation',
      read: false,
    });

    await Notification.create({
      userId: eval2User._id,
      title: 'New evaluation assigned',
      message: 'You have been assigned to evaluate Suresh Kumar for Spring Semester 2026.',
      type: 'evaluation',
      read: false,
    });

    await Notification.create({
      userId: adminUser._id,
      title: 'Evaluation submitted',
      message: "Rohan Mehta's evaluation was submitted by Amit Verma.",
      type: 'evaluation',
      read: false,
    });

    await Notification.create({
      userId: staffUser._id,
      title: 'Welcome to the TPRS',
      message: 'Your HR staff account is ready. You can review evaluations and reports.',
      type: 'system',
      read: false,
    });

    console.log('[Seed] Successfully seeded Indian demo data!');
    return {
      seeded: true,
      departments: 3,
      teachers: 5,
      criteria: 6,
      evaluations: 8,
      demoPassword: DEMO_PASSWORD,
    };
  } catch (error) {
    console.error('[Seed Error]:', error);
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runSeed().then(() => mongoose.connection.close());
}
