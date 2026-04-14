const asyncHandler = require('express-async-handler');
const Message = require('../models/Message');

// @desc    Get my messages
// @route   GET /api/messages/my
const getMyMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find({ user: req.user._id }).sort({ createdAt: -1 });
  // Add a quick count of unread
  const unreadCount = messages.filter(m => !m.isRead).length;
  res.json({ success: true, messages, unreadCount });
});

// @desc    Mark message as read
// @route   PUT /api/messages/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }

  res.json({ success: true, message });
});

// @desc    Delete message
// @route   DELETE /api/messages/:id
const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findOne({ _id: req.params.id, user: req.user._id });
  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }
  await message.deleteOne();
  res.json({ success: true, message: 'Message removed' });
});

module.exports = {
  getMyMessages,
  markAsRead,
  deleteMessage
};
