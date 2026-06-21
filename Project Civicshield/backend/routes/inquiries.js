const express = require('express');
const router = express.Router();
const { createInquiry, getInquiries } = require('../controllers/inquiryController');
const { protect, restrictTo } = require('../middleware/auth');

// Public route to submit inquiry from landing page
router.post('/', createInquiry);

// Protected route to get all inquiries (SuperAdmin only)
router.get('/', protect, restrictTo('SuperAdmin'), getInquiries);

module.exports = router;
