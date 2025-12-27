const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { canViewRequest, canUpdateRequest } = require('../middleware/requestAccess');
const {
  createRequest,
  getRequests,
  getRequestById,
  assignTechnician,
  updateStage,
  updateRequest
} = require('../controllers/maintenanceRequestController');

// All routes require authentication
router.use(authenticate);

// Create request - any authenticated user
router.post('/', createRequest);

// Get all requests - filtered by role
router.get('/', getRequests);

// Get single request - access control via middleware
router.get('/:id', canViewRequest, getRequestById);

// Assign technician - technician (self) or manager/admin
router.patch('/:id/assign', canUpdateRequest, assignTechnician);

// Update stage - access control via middleware
router.patch('/:id/stage', canUpdateRequest, updateStage);

// Update request details - access control via middleware
router.patch('/:id', canUpdateRequest, updateRequest);

// No delete route - requests are never hard-deleted
module.exports = router;
