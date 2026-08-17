import { AcademicSession } from '../models/AcademicSession.js';

export const getSessions = async (req, res) => {
  try {
    const sessions = await AcademicSession.find().sort({ startDate: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSession = async (req, res) => {
  try {
    const { name, startDate, endDate, status } = req.body;
    const session = await AcademicSession.create({
      name,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: status || 'active',
    });
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
