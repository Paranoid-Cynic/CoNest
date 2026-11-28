const Booking = require('../models/Booking')
const Conversation = require('../models/Conversation')
const Message = require('../models/Message')
const Notification = require('../models/Notification')
const Worker = require('../models/Worker')

const getPortalCounts = async (req, res) => {
  try {
    let pendingRequests = 0
    let conversationFilter = { customer: req.user._id }

    if (req.user.role === 'worker') {
      const worker = await Worker.findOne({ user: req.user._id }).select('_id')
      if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
      conversationFilter = { worker: worker._id }
      pendingRequests = await Booking.countDocuments({ worker: worker._id, status: 'pending' })
    }

    const [conversationIds, unreadNotifications] = await Promise.all([
      Conversation.distinct('_id', conversationFilter),
      Notification.countDocuments({ recipient: req.user._id, readAt: null }),
    ])
    const unreadMessages = conversationIds.length
      ? await Message.countDocuments({
        conversation: { $in: conversationIds },
        sender: { $ne: req.user._id },
        readAt: null,
      })
      : 0

    return res.json({ pendingRequests, unreadMessages, unreadNotifications })
  } catch (error) {
    console.error('Portal unread counts lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load portal notification counts right now.' })
  }
}

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate('booking', 'status scheduledAt')
      .sort({ createdAt: -1 })
      .limit(50)
    return res.json({ notifications })
  } catch (error) {
    console.error('Portal notifications lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load notifications right now.' })
  }
}

const markNotificationsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { recipient: req.user._id, readAt: null },
      { $set: { readAt: new Date() } },
    )
    return res.json({ updatedCount: result.modifiedCount })
  } catch (error) {
    console.error('Portal notifications read update failed:', error)
    return res.status(500).json({ message: 'Unable to mark notifications as read right now.' })
  }
}

module.exports = { getNotifications, getPortalCounts, markNotificationsRead }
