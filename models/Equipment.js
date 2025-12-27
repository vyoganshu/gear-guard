// models/Equipment.js
const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Equipment name is required'],
    trim: true
  },
  serialNumber: {
    type: String,
    required: [true, 'Serial number is required'],
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  purchaseDate: {
    type: Date,
    default: null
  },
  warrantyExpiry: {
    type: Date,
    default: null
  },
  assignedTeamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaintenanceTeam',
    required: [true, 'Assigned team is required']
  },
  defaultTechnicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: {
      values: ['active', 'scrapped'],
      message: '{VALUE} is not a valid status'
    },
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes for common queries
equipmentSchema.index({ serialNumber: 1 });
equipmentSchema.index({ assignedTeamId: 1 });
equipmentSchema.index({ status: 1 });
equipmentSchema.index({ category: 1, department: 1 });

module.exports = mongoose.model('Equipment', equipmentSchema);