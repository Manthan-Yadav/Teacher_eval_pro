import { Department } from '../models/Department.js';

export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().populate('headId', 'name email').sort({ name: 1 });
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createDepartment = async (req, res) => {
  try {
    const { name, code, description, headId, status } = req.body;
    const existing = await Department.findOne({ code: code.toUpperCase() });
    if (existing) return res.status(400).json({ message: 'Department code already exists' });

    const department = await Department.create({
      name,
      code: code.toUpperCase(),
      description,
      headId: headId || undefined,
      status: status || 'active',
    });

    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ message: 'Department not found' });

    if (req.body.name) department.name = req.body.name;
    if (req.body.code) department.code = req.body.code.toUpperCase();
    if (req.body.description !== undefined) department.description = req.body.description;
    if (req.body.headId !== undefined) department.headId = req.body.headId || undefined;
    if (req.body.status) department.status = req.body.status;

    await department.save();
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ message: 'Department not found' });

    await department.deleteOne();
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
