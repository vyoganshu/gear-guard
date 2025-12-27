const express = require('express');
const router = express.Router();

const { authenticate, requireRole } = require('../middleware/auth');
const {
  registerUser,
  loginUser,
  getCurrentUser
} = require('../controllers/authController');

// public
router.post('/login', loginUser);

// protected
router.use(authenticate);
router.get('/me', getCurrentUser);
router.post('/register', requireRole('admin'), registerUser);

module.exports = router;
