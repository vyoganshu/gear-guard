// routes/equipment.js
const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment
} = require('../controllers/equipmentController');

// All routes require authentication
router.use(authenticate);

// Create new equipment - admin/manager
router.post('/', requireRole('admin', 'manager'), createEquipment);

// Get all equipment - any authenticated user
router.get('/', getAllEquipment);

// Get single equipment by ID
router.get('/:id', getEquipmentById);

// Update equipment - admin/manager
router.patch('/:id', requireRole('admin', 'manager'), updateEquipment);

module.exports = router;
