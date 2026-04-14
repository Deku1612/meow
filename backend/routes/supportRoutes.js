const express = require('express');
const router = express.Router();
const {
  submitTicket,
  getAllTickets,
  updateTicketStatus,
  deleteTicket
} = require('../controllers/supportController');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

// Public route (with optional auth to capture user ID if logged in)
router.post('/', optionalAuth, submitTicket);

// Admin routes
router.use(protect, adminOnly);
router.get('/', getAllTickets);
router.put('/:id/status', updateTicketStatus);
router.delete('/:id', deleteTicket);

module.exports = router;
