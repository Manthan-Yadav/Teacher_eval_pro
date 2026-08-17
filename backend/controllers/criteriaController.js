import { EvaluationCriteria } from '../models/EvaluationCriteria.js';

export const getCriteria = async (req, res) => {
  try {
    const criteria = await EvaluationCriteria.find().sort({ sortOrder: 1, createdAt: 1 });
    res.json(criteria);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActiveCriteria = async (req, res) => {
  try {
    const criteria = await EvaluationCriteria.find({ status: 'active' }).sort({ sortOrder: 1 });
    res.json(criteria);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCriteria = async (req, res) => {
  try {
    const { name, description, category, maximumScore, weightage, status, sortOrder } = req.body;

    const criterion = await EvaluationCriteria.create({
      name,
      description,
      category,
      maximumScore: maximumScore || 5,
      weightage,
      status: status || 'active',
      sortOrder: sortOrder || 1,
    });

    res.status(201).json(criterion);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCriteria = async (req, res) => {
  try {
    const criterion = await EvaluationCriteria.findById(req.params.id);
    if (!criterion) return res.status(404).json({ message: 'Criteria not found' });

    if (req.body.name) criterion.name = req.body.name;
    if (req.body.description !== undefined) criterion.description = req.body.description;
    if (req.body.category) criterion.category = req.body.category;
    if (req.body.maximumScore) criterion.maximumScore = req.body.maximumScore;
    if (req.body.weightage !== undefined) criterion.weightage = req.body.weightage;
    if (req.body.status) criterion.status = req.body.status;
    if (req.body.sortOrder !== undefined) criterion.sortOrder = req.body.sortOrder;

    await criterion.save();
    res.json(criterion);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCriteria = async (req, res) => {
  try {
    const criterion = await EvaluationCriteria.findById(req.params.id);
    if (!criterion) return res.status(404).json({ message: 'Criteria not found' });

    await criterion.deleteOne();
    res.json({ message: 'Criteria deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
