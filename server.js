const express = require('express');
const connectDB = require('./db');

const authRoutes = require('./routes/auth');
const equipmentRoutes = require('./routes/equipment');
const maintenanceRequestRoutes = require('./routes/maintenanceRequests');

require('dotenv').config();

const app = express();

// DB
connectDB();

// Middleware
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/maintenance-requests', maintenanceRequestRoutes);

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🔥 GearGuard backend running on port ${PORT}`);
});
console.log('authRoutes:', typeof authRoutes);
console.log('equipmentRoutes:', typeof equipmentRoutes);
console.log('maintenanceRequestRoutes:', typeof maintenanceRequestRoutes);
