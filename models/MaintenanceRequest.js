// models/MaintenanceRequest.js
const mongoose = require('mongoose');

const maintenanceRequestSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  description: {
    type: String,
    default: '',
    trim: true
  },
  type: {
    type: String,
    enum: {
      values: ['corrective', 'preventive'],
      message: '{VALUE} is not a valid maintenance type'
    },
    required: [true, 'Maintenance type is required']
  },
  equipmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Equipment',
    required: [true, 'Equipment is required']
  },
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaintenanceTeam',
    required: [true, 'Team is required']
  },
  technicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  stage: {
    type: String,
    enum: {
      values: ['new', 'in_progress', 'repaired', 'scrap'],
      message: '{VALUE} is not a valid stage'
    },
    default: 'new'
  },
  scheduledDate: {
    type: Date,
    required: function() {
      // Only required if type is 'preventive'
      return this.type === 'preventive';
    },
    validate: {
      validator: function(v) {
        // If type is preventive, scheduledDate must be provided
        if (this.type === 'preventive' && !v) {
          return false;
        }
        return true;
      },
      message: 'Scheduled date is required for preventive maintenance'
    }
  },
  duration: {
    type: Number, // hours
    default: null,
    min: [0, 'Duration cannot be negative']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

// Compound indexes for common query patterns
maintenanceRequestSchema.index({ equipmentId: 1, stage: 1 });
maintenanceRequestSchema.index({ teamId: 1, stage: 1 });
maintenanceRequestSchema.index({ technicianId: 1, stage: 1 });
maintenanceRequestSchema.index({ type: 1, scheduledDate: 1 });
maintenanceRequestSchema.index({ createdAt: -1 }); // Recent requests first

module.exports = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);