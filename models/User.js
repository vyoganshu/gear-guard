// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(v);
      },
      message: 'Invalid email format'
    }
  },
  role: {
    type: String,
    enum: {
      values: ['admin', 'manager', 'technician', 'user'],
      message: '{VALUE} is not a valid role'
    },
    required: [true, 'Role is required']
  },
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaintenanceTeam',
    default: null
  },
  avatarUrl: {
    type: String,
    default: null
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Indexes for performance
userSchema.index({ teamId: 1 });
userSchema.index({ role: 1 });

module.exports = mongoose.model('User', userSchema);