const Conversation = require('../models/Conversation');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');
const { encrypt, decrypt, hashData } = require('../utils/crypto');
const { getChatResponse } = require('../services/deepseekService');

// GET /api/conversations/:reportId
exports.getConversations = async (req, res) => {
  try {
    const { secretPhrase } = req.query;
    const report = await Report.findOne({ $or: [{ _id: req.params.reportId }, { trackingId: req.params.reportId }] });
    if (!report) return res.status(404).json({ error: 'Report not found.' });

    if (req.user?.userType === 'staff' && req.user.role !== 'SuperAdmin') {
      if (String(report.tenantId) !== String(req.user.tenantId))
        return res.status(403).json({ error: 'Access denied.' });
    }

    if (req.user?.userType === 'reporter' && report.reporterId) {
      if (String(report.reporterId) !== String(req.user.id)) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    if (report.claimHash && !(req.user?.userType === 'staff' || (req.user?.userType === 'reporter' && String(report.reporterId) === String(req.user.id)))) {
      if (!secretPhrase) {
        return res.status(401).json({ error: 'Secret phrase is required to view this conversation.' });
      }
      if (hashData(secretPhrase) !== report.claimHash) {
        return res.status(401).json({ error: 'Invalid secret phrase.' });
      }
    }

    const messages = await Conversation.find({ reportId: report._id })
      .sort({ createdAt: 1 })
      .populate('senderId', 'name role')
      .lean();

    const decrypted = messages.map(m => ({ ...m, message: decrypt(m.encryptedMessage) }));

    res.json({ success: true, messages: decrypted, reportId: report._id, trackingId: report.trackingId });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// POST /api/conversations/:reportId
exports.sendMessage = async (req, res) => {
  try {
    const { message, trackingId, secretPhrase } = req.body;
    if (!message?.trim()) return res.status(400).json({ error: 'Message cannot be empty.' });

    const report = await Report.findOne({
      $or: [{ _id: req.params.reportId }, { trackingId: req.params.reportId }]
    });
    if (!report) return res.status(404).json({ error: 'Report not found.' });

    if (req.user?.userType === 'staff') {
      if (req.user.role !== 'SuperAdmin' && String(report.tenantId) !== String(req.user.tenantId)) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    if (req.user?.userType === 'reporter' && report.reporterId) {
      if (String(report.reporterId) !== String(req.user.id)) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    if (!req.user && report.claimHash) {
      if (!secretPhrase) {
        return res.status(401).json({ error: 'Secret phrase is required to send messages to this report.' });
      }
      if (hashData(secretPhrase) !== report.claimHash) {
        return res.status(401).json({ error: 'Invalid secret phrase.' });
      }
    }

    const senderType = req.user?.userType === 'staff' ? 'Staff' : req.user?.userType === 'reporter' ? 'Reporter' : 'Anonymous';
    const senderId = req.user?.userType === 'staff' ? req.user.id : null;
    const encryptedMessage = encrypt(message);

    let aiDraftedResponse = null;
    if (senderType !== 'Staff') {
      try {
        aiDraftedResponse = await getChatResponse(
          `A whistleblower sent this message about their case: "${message}". Draft a professional, empathetic response that acknowledges their message and provides next steps. Keep it under 100 words.`,
          [], []
        );
      } catch { /* ignore */ }
    }

    const conversation = await Conversation.create({
      reportId: report._id,
      tenantId: report.tenantId,
      senderType,
      senderId,
      encryptedMessage,
      aiDraftedResponse,
      isApprovedByHuman: false,
    });

    if (senderType === 'Staff') {
      await AuditLog.create({
        tenantId: report.tenantId,
        staffId: req.user.id,
        action: 'Sent Message to Reporter',
        targetId: report._id,
        targetType: 'Report',
      });
    }

    const populated = await Conversation.findById(conversation._id).populate('senderId', 'name role').lean();
    res.status(201).json({ success: true, message: { ...populated, message: decrypt(populated.encryptedMessage) } });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// PATCH /api/conversations/:id/approve-ai
exports.approveAIDraft = async (req, res) => {
  try {
    const msg = await Conversation.findById(req.params.id);
    if (!msg) return res.status(404).json({ error: 'Message not found.' });

    const report = await Report.findById(msg.reportId);
    if (!report) return res.status(404).json({ error: 'Associated report not found.' });

    if (req.user.role !== 'SuperAdmin' && String(report.tenantId) !== String(req.user.tenantId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    msg.isApprovedByHuman = true;
    await msg.save();

    res.json({ success: true, message: msg });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
