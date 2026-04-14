const asyncHandler = require('express-async-handler');
const Ticket = require('../models/Ticket');

// @desc    Submit a new support/feedback ticket (Public)
// @route   POST /api/support
const submitTicket = asyncHandler(async (req, res) => {
  const { name, email, type, subject, message } = req.body;

  if (!name || !email || !type || !subject || !message) {
    res.status(400);
    throw new Error('Please provide all required fields');
  }

  const ticketData = { name, email, type, subject, message };
  
  if (req.user) {
    ticketData.user = req.user._id;
  }

  const ticket = await Ticket.create(ticketData);

  res.status(201).json({
    success: true,
    message: 'Your request has been successfully submitted.',
    ticket
  });
});

// @desc    Get all tickets (Admin)
// @route   GET /api/support
const getAllTickets = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, type, search, date } = req.query;
  const query = {};

  if (status) query.status = status;
  if (type) query.type = type;
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } }
    ];
  }

  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    query.createdAt = { $gte: startOfDay, $lte: endOfDay };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Ticket.countDocuments(query);
  
  const tickets = await Ticket.find(query)
    .populate('user', 'name email _id')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    tickets,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

// @desc    Update ticket status/memo (Admin)
// @route   PUT /api/support/:id/status
const updateTicketStatus = asyncHandler(async (req, res) => {
  const { status, adminMemo } = req.body;
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  if (status) ticket.status = status;
  if (adminMemo !== undefined) ticket.adminMemo = adminMemo;

  await ticket.save();

  res.json({
    success: true,
    message: 'Ticket updated successfully',
    ticket
  });
});

// @desc    Delete a ticket (Admin)
// @route   DELETE /api/support/:id
const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  await ticket.deleteOne();
  
  res.json({
    success: true,
    message: 'Ticket deleted successfully'
  });
});

module.exports = {
  submitTicket,
  getAllTickets,
  updateTicketStatus,
  deleteTicket
};
