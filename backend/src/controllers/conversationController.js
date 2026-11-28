const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Conversation = require('../models/Conversation')
const Message = require('../models/Message')
const Worker = require('../models/Worker')

const conversationPopulation = [
  { path: 'customer', select: 'fullName' },
  {
    path: 'worker',
    select: 'user',
    populate: { path: 'user', select: 'fullName' },
  },
  { path: 'service', select: 'name category' },
]

const getConversationFilter = async (user) => {
  if (user.role === 'customer') return { customer: user._id }
  const worker = await Worker.findOne({ user: user._id }).select('_id')
  if (!worker) return null
  return { worker: worker._id }
}

const conversationForUser = async (user, conversationId) => {
  if (!mongoose.isValidObjectId(conversationId)) return { invalid: true }
  const filter = await getConversationFilter(user)
  if (!filter) return { missingWorker: true }
  const conversation = await Conversation.findOne({ _id: conversationId, ...filter })
  return { conversation }
}

const serializeConversation = async (conversation, userId) => {
  const unreadCount = await Message.countDocuments({
    conversation: conversation._id,
    sender: { $ne: userId },
    readAt: null,
  })
  return {
    id: conversation._id,
    customer: conversation.customer,
    worker: conversation.worker,
    service: conversation.service,
    booking: conversation.booking,
    lastMessage: conversation.lastMessage,
    lastSender: conversation.lastSender,
    lastMessageAt: conversation.lastMessageAt,
    unreadCount,
  }
}

const getConversations = async (req, res) => {
  try {
    const filter = await getConversationFilter(req.user)
    if (!filter) return res.status(404).json({ message: 'Worker profile was not found.' })
    const conversations = await Conversation.find(filter)
      .populate(conversationPopulation)
      .sort({ lastMessageAt: -1 })
    return res.json({
      conversations: await Promise.all(conversations.map((conversation) => serializeConversation(conversation, req.user._id))),
    })
  } catch (error) {
    console.error('Conversation list lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load your conversations right now.' })
  }
}

const createOrGetWorkerConversation = async (req, res) => {
  const { bookingId } = req.body || {}
  if (!mongoose.isValidObjectId(bookingId)) {
    return res.status(400).json({ message: 'A valid booking request is required to start a conversation.' })
  }
  try {
    const worker = await Worker.findOne({ user: req.user._id }).select('_id')
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const booking = await Booking.findOne({ _id: bookingId, worker: worker._id })
      .select('customer worker service')
    if (!booking) return res.status(404).json({ message: 'Booking request was not found.' })

    const conversation = await Conversation.findOneAndUpdate(
      { customer: booking.customer, worker: worker._id },
      {
        $set: {
          booking: booking._id,
          service: booking.service,
        },
        $setOnInsert: {
          customer: booking.customer,
          worker: worker._id,
          lastMessageAt: new Date(),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).populate(conversationPopulation)
    return res.status(200).json({
      conversation: await serializeConversation(conversation, req.user._id),
    })
  } catch (error) {
    if (error?.code === 11000) {
      try {
        const worker = await Worker.findOne({ user: req.user._id }).select('_id')
        if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
        const booking = await Booking.findOne({ _id: bookingId, worker: worker._id })
          .select('customer')
        const conversation = booking
          ? await Conversation.findOne({ customer: booking.customer, worker: worker._id })
            .populate(conversationPopulation)
          : null
        if (conversation) {
          return res.json({
            conversation: await serializeConversation(conversation, req.user._id),
          })
        }
      } catch (lookupError) {
        console.error('Existing worker conversation lookup failed:', lookupError)
        return res.status(500).json({ message: 'Unable to open this conversation right now.' })
      }
    }
    console.error('Worker conversation creation failed:', error)
    return res.status(500).json({ message: 'Unable to open this conversation right now.' })
  }
}

const getConversationMessages = async (req, res) => {
  try {
    const { conversation, invalid, missingWorker } = await conversationForUser(req.user, req.params.conversationId)
    if (invalid) return res.status(400).json({ message: 'Conversation ID is invalid.' })
    if (missingWorker) return res.status(404).json({ message: 'Worker profile was not found.' })
    if (!conversation) return res.status(404).json({ message: 'Conversation was not found.' })
    const messages = await Message.find({ conversation: conversation._id })
      .sort({ createdAt: -1 })
      .limit(100)
    messages.reverse()
    return res.json({ messages })
  } catch (error) {
    console.error('Conversation messages lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load messages right now.' })
  }
}

const sendConversationMessage = async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''
  if (!text || text.length > 2000) {
    return res.status(400).json({ message: 'Messages must contain between 1 and 2000 characters.' })
  }
  try {
    const { conversation, invalid, missingWorker } = await conversationForUser(req.user, req.params.conversationId)
    if (invalid) return res.status(400).json({ message: 'Conversation ID is invalid.' })
    if (missingWorker) return res.status(404).json({ message: 'Worker profile was not found.' })
    if (!conversation) return res.status(404).json({ message: 'Conversation was not found.' })

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      text,
    })
    await Conversation.updateOne(
      { _id: conversation._id, lastMessageAt: { $lte: message.createdAt } },
      {
        $set: {
          lastMessage: text,
          lastSender: req.user._id,
          lastMessageAt: message.createdAt,
        },
      },
    )
    return res.status(201).json({ message })
  } catch (error) {
    console.error('Conversation message send failed:', error)
    return res.status(500).json({ message: 'Unable to send this message right now.' })
  }
}

const markConversationRead = async (req, res) => {
  try {
    const { conversation, invalid, missingWorker } = await conversationForUser(req.user, req.params.conversationId)
    if (invalid) return res.status(400).json({ message: 'Conversation ID is invalid.' })
    if (missingWorker) return res.status(404).json({ message: 'Worker profile was not found.' })
    if (!conversation) return res.status(404).json({ message: 'Conversation was not found.' })
    await Message.updateMany(
      { conversation: conversation._id, sender: { $ne: req.user._id }, readAt: null },
      { $set: { readAt: new Date() } },
    )
    return res.json({ message: 'Conversation marked as read.' })
  } catch (error) {
    console.error('Conversation read update failed:', error)
    return res.status(500).json({ message: 'Unable to update read status right now.' })
  }
}

module.exports = {
  createOrGetWorkerConversation,
  getConversationMessages,
  getConversations,
  markConversationRead,
  sendConversationMessage,
}
