const Inquiry = require('../models/Inquiry');

exports.createInquiry = async (req, res) => {
  try {
    const { orgName, contactName, workEmail, message } = req.body;
    if (!orgName || !contactName || !workEmail) {
      return res.status(400).json({ error: 'Organization name, contact name, and work email are required.' });
    }

    const inquiry = await Inquiry.create({
      orgName,
      contactName,
      workEmail,
      message
    });

    res.status(201).json({ success: true, message: 'Inquiry submitted successfully', inquiry });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, inquiries });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
