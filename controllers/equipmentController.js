// controllers/equipmentController.js
const { Equipment } = require('../models/Equipment');

// Create new equipment (Admin/Manager)
const createEquipment = async (req, res) => {
  try {
    const { name, serialNumber, category, location, assignedTeamId } = req.body;

    const existing = await Equipment.findOne({ serialNumber });
    if (existing) return res.status(400).json({ error: 'Equipment with this serial number already exists' });

    const newEquipment = await Equipment.create({
      name,
      serialNumber,
      category,
      location,
      assignedTeamId: assignedTeamId || null,
      status: 'active' // default status
    });

    res.status(201).json({ message: 'Equipment created successfully', equipment: newEquipment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all equipment
const getAllEquipment = async (req, res) => {
  try {
    const equipmentList = await Equipment.find().populate('assignedTeamId', 'name');
    res.json({ equipment: equipmentList });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single equipment by ID
const getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id).populate('assignedTeamId', 'name');
    if (!equipment) return res.status(404).json({ error: 'Equipment not found' });

    res.json({ equipment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update equipment (Admin/Manager)
const updateEquipment = async (req, res) => {
  try {
    const { name, category, location, assignedTeamId, status } = req.body;

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) return res.status(404).json({ error: 'Equipment not found' });

    if (name) equipment.name = name;
    if (category) equipment.category = category;
    if (location) equipment.location = location;
    if (assignedTeamId) equipment.assignedTeamId = assignedTeamId;
    if (status) equipment.status = status;

    await equipment.save();

    res.json({ message: 'Equipment updated successfully', equipment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment
};
