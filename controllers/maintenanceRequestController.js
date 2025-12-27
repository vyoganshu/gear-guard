// controllers/maintenanceRequestController.js
const { MaintenanceRequest } = require('../models/MaintenanceRequest');
const mongoose = require('mongoose');

// Create new maintenance request
const createRequest = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { subject, description, type, equipmentId, scheduledDate, duration } = req.body;
    const user = req.user;

    const equipment = await Equipment.findById(equipmentId).session(session);
    if (!equipment) {
      await session.abortTransaction();
      return res.status(404).json({ error: 'Equipment not found' });
    }

    if (equipment.status === 'scrapped') {
      await session.abortTransaction();
      return res.status(400).json({ error: 'Cannot create request for scrapped equipment' });
    }

    if (type === 'preventive' && !['manager', 'admin'].includes(user.role)) {
      await session.abortTransaction();
      return res.status(403).json({ error: 'Only managers/admins can create preventive maintenance' });
    }

    if (type === 'preventive' && !scheduledDate) {
      await session.abortTransaction();
      return res.status(400).json({ error: 'Scheduled date required for preventive maintenance' });
    }

    const teamId = equipment.assignedTeamId;

    const newRequest = await MaintenanceRequest.create([{
      subject,
      description,
      type,
      equipmentId,
      teamId,
      scheduledDate: type === 'preventive' ? scheduledDate : scheduledDate || null,
      duration,
      createdBy: user._id,
      stage: 'new'
    }], { session });

    await session.commitTransaction();

    const populatedRequest = await MaintenanceRequest.findById(newRequest[0]._id)
      .populate('equipmentId', 'name serialNumber category')
      .populate('teamId', 'name')
      .populate('createdBy', 'name email');

    res.status(201).json({ message: 'Request created successfully', request: populatedRequest });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

// Get all requests filtered by role
const getRequests = async (req, res) => {
  try {
    const user = req.user;
    let filter = {};

    if (user.role === 'manager' || user.role === 'technician') {
      if (!user.teamId) return res.status(403).json({ error: 'You must be assigned to a team' });
      filter.teamId = user.teamId;
    } else if (user.role === 'user') {
      filter.createdBy = user._id;
    }

    if (req.query.stage) filter.stage = req.query.stage;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.equipmentId) filter.equipmentId = req.query.equipmentId;

    const requests = await MaintenanceRequest.find(filter)
      .populate('equipmentId', 'name serialNumber category location')
      .populate('teamId', 'name')
      .populate('technicianId', 'name email avatarUrl')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single request
const getRequestById = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findById(req.params.id)
      .populate('equipmentId', 'name serialNumber category location department')
      .populate('teamId', 'name members')
      .populate('technicianId', 'name email avatarUrl role')
      .populate('createdBy', 'name email');

    res.json({ request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Assign technician to request
const assignTechnician = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { technicianId } = req.body;
    const request = req.maintenanceRequest;
    const user = req.user;

    const technician = await User.findById(technicianId).session(session);
    if (!technician) return res.status(404).json({ error: 'Technician not found' });
    if (technician.role !== 'technician') return res.status(400).json({ error: 'User is not a technician' });
    if (!technician.teamId?.equals(request.teamId)) return res.status(400).json({ error: 'Technician must belong to request team' });

    if (user.role === 'technician' && !user._id.equals(technicianId)) {
      await session.abortTransaction();
      return res.status(403).json({ error: 'Technicians can only assign themselves' });
    }
    if (user.role === 'manager' && !user.teamId?.equals(request.teamId)) {
      await session.abortTransaction();
      return res.status(403).json({ error: 'Can only assign technicians from your team' });
    }
    if (!['admin', 'manager', 'technician'].includes(user.role)) {
      await session.abortTransaction();
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    request.technicianId = technicianId;
    request.stage = 'in_progress';
    await request.save({ session });

    await session.commitTransaction();

    const updatedRequest = await MaintenanceRequest.findById(request._id)
      .populate('equipmentId', 'name serialNumber')
      .populate('teamId', 'name')
      .populate('technicianId', 'name email avatarUrl');

    res.json({ message: 'Technician assigned and stage updated', request: updatedRequest });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

// Update stage (Kanban transition)
const updateStage = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { stage, duration } = req.body;
    const request = req.maintenanceRequest;
    const user = req.user;

    const currentStage = request.stage;
    const allowedTransitions = { 'new': ['in_progress'], 'in_progress': ['repaired'] };

    if (stage === 'scrap') {
      if (!['manager', 'admin'].includes(user.role)) {
        await session.abortTransaction();
        return res.status(403).json({ error: 'Only managers/admins can scrap requests' });
      }
      request.stage = 'scrap';
      await Equipment.findByIdAndUpdate(request.equipmentId, { status: 'scrapped' }, { session });
      await request.save({ session });
      await session.commitTransaction();

      const updatedRequest = await MaintenanceRequest.findById(request._id)
        .populate('equipmentId', 'name serialNumber status')
        .populate('technicianId', 'name email');

      return res.json({ message: 'Request scrapped', request: updatedRequest });
    }

    if (!allowedTransitions[currentStage]?.includes(stage)) {
      await session.abortTransaction();
      return res.status(400).json({ error: `Invalid transition from ${currentStage} to ${stage}` });
    }

    if (currentStage === 'in_progress' && stage === 'repaired') {
      if (!request.technicianId?.equals(user._id) && user.role !== 'admin') {
        await session.abortTransaction();
        return res.status(403).json({ error: 'Only assigned technician can mark as repaired' });
      }
      if (!duration) {
        await session.abortTransaction();
        return res.status(400).json({ error: 'Duration required when marking as repaired' });
      }
      request.duration = duration;
    }

    request.stage = stage;
    await request.save({ session });
    await session.commitTransaction();

    const updatedRequest = await MaintenanceRequest.findById(request._id)
      .populate('equipmentId', 'name serialNumber')
      .populate('technicianId', 'name email');

    res.json({ message: 'Stage updated successfully', request: updatedRequest });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

// Update request details
const updateRequest = async (req, res) => {
  try {
    const request = req.maintenanceRequest;
    const { subject, description, scheduledDate, duration } = req.body;

    if (subject) request.subject = subject;
    if (description !== undefined) request.description = description;
    if (scheduledDate) request.scheduledDate = scheduledDate;
    if (duration) request.duration = duration;

    await request.save();

    const updatedRequest = await MaintenanceRequest.findById(request._id)
      .populate('equipmentId', 'name serialNumber')
      .populate('teamId', 'name')
      .populate('technicianId', 'name email');

    res.json({ message: 'Request updated successfully', request: updatedRequest });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  assignTechnician,
  updateStage,
  updateRequest
};