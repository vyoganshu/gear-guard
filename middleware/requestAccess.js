const MaintenanceRequest = require('../models/MaintenanceRequest');

const canViewRequest = async (req, res, next) => {
  const request = await MaintenanceRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });

  const user = req.user;

  if (
    user.role === 'admin' ||
    (user.teamId && user.teamId.equals(request.teamId)) ||
    request.createdBy?.equals(user._id)
  ) {
    req.maintenanceRequest = request;
    return next();
  }

  res.status(403).json({ error: 'Access denied' });
};

const canUpdateRequest = async (req, res, next) => {
  const request = await MaintenanceRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });

  const user = req.user;

  if (
    user.role === 'admin' ||
    (user.role === 'manager' && user.teamId?.equals(request.teamId)) ||
    (user.role === 'technician' && request.technicianId?.equals(user._id))
  ) {
    req.maintenanceRequest = request;
    return next();
  }

  res.status(403).json({ error: 'Cannot update request' });
};

module.exports = { canViewRequest, canUpdateRequest };
