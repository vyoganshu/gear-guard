// models/MaintenanceTeam.js
const mongoose = require('mongoose');

const maintenanceTeamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Team name is required'],
    unique: true,
    trim: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// Indexes
maintenanceTeamSchema.index({ name: 1 });

module.exports = mongoose.model('MaintenanceTeam', maintenanceTeamSchema);