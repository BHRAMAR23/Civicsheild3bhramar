const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { getChatResponse } = require('../services/deepseekService');
const { normalizePhone } = require('../utils/phone');

// Persistent in-memory arrays for dynamic mock CRUD operations
let mockTenants = [
  {
    _id: '60c72b2f9b1d8b3a4c8e1a10',
    organizationId: 'ADBU-2024',
    orgName: 'Assam Don Bosco University',
    sectorType: 'Academic',
    contactEmail: 'compliance@adbu.edu.in',
    contactPhone: '+91-9000000002',
    address: 'Azara, Guwahati – 781017',
    subscriptionPlan: 'basic',
    createdAt: new Date().toISOString()
  },
  {
    _id: '60c72b2f9b1d8b3a4c8e1a13',
    organizationId: 'TECHCORP-NE01',
    orgName: 'NorthEast TechCorp Pvt. Ltd.',
    sectorType: 'Corporate',
    contactEmail: 'ethics@netechcorp.in',
    contactPhone: '+91-9000000003',
    address: 'Dispur, Guwahati, Assam',
    subscriptionPlan: 'premium',
    createdAt: new Date().toISOString()
  }
];

const mockUsers = {
  superadmin: {
    id: '60c72b2f9b1d8b3a4c8e1a11',
    name: 'Super Admin',
    email: 'superadmin@civicshield.io',
    phone: '+919100000001',
    role: 'SuperAdmin',
    department: 'Platform Administration',
    tenantId: '60c72b2f9b1d8b3a4c8e1a10',
    orgName: 'CivicShield Platform'
  },
  orgadmin: {
    id: '60c72b2f9b1d8b3a4c8e1a12',
    name: 'Mr. B Jyoti',
    email: 'orgadmin@adbu.edu.in',
    phone: '+919100000002',
    role: 'OrgAdmin',
    department: 'Internal Compliance Cell',
    tenantId: '60c72b2f9b1d8b3a4c8e1a10',
    orgName: 'Assam Don Bosco University'
  }
};

let mockReports = [
  {
    _id: '60c72b2f9b1d8b3a4c8e1b01',
    trackingId: 'CS-482-910',
    title: 'Repeated Harassment by Department Head',
    category: 'Harassment',
    priority: 'High',
    status: 'Under Review',
    redFlagScore: 82,
    isUrgent: true,
    department: 'Computer Science',
    isAnonymous: true,
    aiProcessed: true,
    aiSummary: 'AI Summary: Repeated Harassment by Department Head. Sexist remarks and unfair grading reported in CS lab.',
    decryptedContent: 'I am writing to report repeated harassment by our department head. Over the last semester, they have made multiple inappropriate personal comments and threatened my academic status.',
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
  },
  {
    _id: '60c72b2f9b1d8b3a4c8e1b02',
    trackingId: 'CS-892-124',
    title: 'Suspected Exam Paper Leak',
    category: 'Academic Dishonesty',
    priority: 'High',
    status: 'In Investigation',
    redFlagScore: 71,
    isUrgent: false,
    department: 'MCA Programme',
    isAnonymous: true,
    aiProcessed: true,
    aiSummary: 'AI Summary: Suspected Exam Paper Leak. Mid-semester DBMS paper allegedly distributed beforehand.',
    decryptedContent: 'There is a rumor that the mid-semester DBMS exam paper for MCA has been leaked on a WhatsApp group. Multiple students had access to it prior to the exam.',
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
  },
  {
    _id: '60c72b2f9b1d8b3a4c8e1b03',
    trackingId: 'CS-329-873',
    title: 'Missing Library Funds',
    category: 'Financial Fraud',
    priority: 'Medium',
    status: 'Open',
    redFlagScore: 60,
    isUrgent: false,
    department: 'Student Affairs',
    isAnonymous: true,
    aiProcessed: true,
    aiSummary: 'AI Summary: Missing Library Funds. Fees collected for CS/MCA books misappropriated.',
    decryptedContent: 'A significant portion of the funds allocated for purchase of new library books for the CS/MCA departments seems to be unaccounted for. We noticed discrepancies in the ledger.',
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  }
];

let mockPolicies = [
  {
    _id: '60c72b2f9b1d8b3a4c8e1c01',
    title: 'Anti-Harassment and Discrimination Policy',
    category: 'Harassment & Discrimination',
    shortDescription: 'CivicShield prohibits all forms of harassment, bullying, and discrimination.',
    policyText: 'Mock Policy text for Anti-Harassment...'
  },
  {
    _id: '60c72b2f9b1d8b3a4c8e1c02',
    title: 'Financial Integrity and Anti-Fraud Policy',
    category: 'Financial Integrity',
    shortDescription: 'All employees must maintain the highest standards of financial integrity.',
    policyText: 'Mock Policy text for Financial Integrity...'
  }
];

let mockStaff = [
  {
    _id: '60c72b2f9b1d8b3a4c8e1a12',
    name: 'Mr. B Jyoti',
    email: 'orgadmin@adbu.edu.in',
    phone: '+919100000002',
    role: 'OrgAdmin',
    department: 'Internal Compliance Cell',
    isActive: true
  },
  {
    _id: '60c72b2f9b1d8b3a4c8e1a14',
    name: 'Mr. Rajiv Borah',
    email: 'investigator@adbu.edu.in',
    phone: '+919100000003',
    role: 'Investigator',
    department: 'Student Affairs',
    isActive: true
  }
];

let mockInquiries = [
  {
    _id: 'mock-inquiry-1',
    orgName: 'Assam Don Bosco University',
    contactName: 'Dr. Stephen',
    workEmail: 'stephen@adbu.edu.in',
    message: 'We would like to pilot CivicShield at our campus. Please contact us for integration options.',
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  }
];

let mockConversations = [
  {
    _id: 'mock-msg-1',
    reportId: '60c72b2f9b1d8b3a4c8e1b01',
    tenantId: '60c72b2f9b1d8b3a4c8e1a10',
    senderType: 'Reporter',
    senderId: null,
    message: 'Hello, I wanted to follow up on my harassment report. Any updates?',
    aiDraftedResponse: 'Acknowledge the follow-up, state that the investigation is ongoing, and thank them for their patience.',
    isApprovedByHuman: false,
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  },
  {
    _id: 'mock-msg-2',
    reportId: '60c72b2f9b1d8b3a4c8e1b01',
    tenantId: '60c72b2f9b1d8b3a4c8e1a10',
    senderType: 'Staff',
    senderId: { _id: '60c72b2f9b1d8b3a4c8e1a12', name: 'Mr. B Jyoti', role: 'OrgAdmin' },
    message: 'Thank you for reaching out. We have assigned an investigator to look into this. Please hold on.',
    aiDraftedResponse: null,
    isApprovedByHuman: true,
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
  }
];

module.exports = async (req, res, next) => {
  // STRICT MODE: If OFFLINE_MOCK_MODE is not explicitly 'true', never intercept.
  // Instead, block requests with a 503 Service Unavailable if MongoDB Atlas is disconnected.
  if (process.env.OFFLINE_MOCK_MODE !== 'true') {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is disconnected. CivicShield requires MongoDB Atlas to be online.' });
    }
    return next();
  }


  const { method, path: reqPath } = req;
  console.log(`[Offline Mock Mode] Intercepted ${method} ${reqPath}`);

  // 1. Send OTP route
  if (reqPath === '/api/auth/send-otp' && method === 'POST') {
    const { phone } = req.body;
    const normalized = normalizePhone(phone);
    return res.json({
      success: true,
      message: `OTP sent to ${normalized}. (Use code: 123456)`,
      testMode: false,
      testOTP: '123456'
    });
  }

  // 2. Verify OTP route
  if (reqPath === '/api/auth/verify-otp' && method === 'POST') {
    const { phone, otp } = req.body;
    if (otp !== '123456') {
      return res.status(401).json({ error: 'Invalid or expired OTP.' });
    }

    const normalized = normalizePhone(phone);
    let selectedUser = mockUsers[normalized];
    if (!selectedUser) {
      const isSuper = phone.includes('0001');
      selectedUser = isSuper ? mockUsers.superadmin : mockUsers.orgadmin;
    }

    // Generate valid JWT token using mock credentials
    const token = jwt.sign(
      { id: selectedUser.id, role: selectedUser.role, tenantId: selectedUser.tenantId, userType: 'staff' },
      process.env.JWT_SECRET || 'civicshield_super_secret_jwt_2024_change_in_production_min32chars',
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      user: selectedUser
    });
  }

  // Make SuperAdmin route
  if (reqPath === '/api/auth/make-super-admin' && method === 'POST') {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

    const normalized = normalizePhone(phone);
    mockUsers[normalized] = {
      id: 'mock-user-' + Math.random().toString(36).slice(2, 9),
      name: 'Super Admin User',
      email: `admin_${Date.now()}@civicshield.io`,
      phone: normalized,
      role: 'SuperAdmin',
      department: 'Platform Administration',
      tenantId: '60c72b2f9b1d8b3a4c8e1a10',
      orgName: 'CivicShield Platform'
    };

    return res.json({
      success: true,
      message: `User ${normalized} has been successfully promoted/created as SuperAdmin.`,
      user: mockUsers[normalized]
    });
  }

  // 3. Health Check
  if (reqPath === '/api/health') {
    return res.json({ status: 'OK', message: 'CivicShield API running in Offline Mock Mode', timestamp: new Date() });
  }

  // 4. Me endpoint
  if (reqPath === '/api/auth/me') {
    const authHeader = req.headers.authorization;
    const isSuper = !authHeader || !authHeader.includes('orgadmin');
    const selectedUser = isSuper ? mockUsers.superadmin : mockUsers.orgadmin;
    return res.json({ success: true, user: selectedUser });
  }

  // 5. Reports endpoints
  if (reqPath.startsWith('/api/reports')) {
    if (method === 'GET') {
      if (reqPath === '/api/reports/my') {
        return res.json({ success: true, reports: mockReports });
      }
      if (reqPath.startsWith('/api/reports/track/')) {
        const tid = reqPath.split('/').pop();
        const report = mockReports.find(r => r.trackingId === tid || r._id === tid) || mockReports[0];
        const tenant = mockTenants.find(t => String(t._id) === String(report.tenantId)) || mockTenants[0];
        return res.json({
          success: true,
          report: {
            trackingId: report.trackingId,
            title: report.title,
            status: report.status,
            priority: report.priority,
            category: report.category,
            submittedAt: report.createdAt,
            updatedAt: report.createdAt,
            orgName: tenant.orgName,
            resolutionNote: report.resolutionNote,
            aiSummary: report.aiSummary,
          }
        });
      }
      const match = reqPath.match(/\/api\/reports\/([a-f0-9A-Za-z-]+)/);
      if (match) {
        const report = mockReports.find(r => r._id === match[1] || r.trackingId === match[1]) || mockReports[0];
        return res.json({
          success: true,
          report: {
            ...report,
            decryptedContent: report.decryptedContent || 'No decrypted content available in mock data.'
          },
          evidence: []
        });
      }
      return res.json({ success: true, reports: mockReports, total: mockReports.length });
    }
    if (method === 'POST') {
      if (reqPath.includes('/evidence/')) {
        return res.json({ success: true, message: 'Mock evidence files uploaded and metadata stripped.' });
      }
      const newReport = {
        _id: 'mock-report-' + Math.random().toString(36).slice(2, 9),
        trackingId: 'CS-' + Math.floor(100 + Math.random() * 900) + '-' + Math.floor(100 + Math.random() * 900),
        ...req.body,
        status: 'Open',
        decryptedContent: req.body.content || 'Mock content for new report.',
        createdAt: new Date().toISOString()
      };
      mockReports.push(newReport);
      return res.status(201).json({
        success: true,
        trackingId: newReport.trackingId,
        message: 'Your report has been submitted securely. Save your tracking ID to monitor progress.',
        reportId: newReport._id,
      });
    }
    if (method === 'PATCH' && reqPath.includes('/status')) {
      const match = reqPath.match(/\/api\/reports\/([a-f0-9A-Za-z-]+)\/status/);
      const reportId = match ? match[1] : null;
      const report = mockReports.find(r => r._id === reportId || r.trackingId === reportId);
      if (!report) return res.status(404).json({ error: 'Report not found.' });

      const { status, priority, resolutionNote } = req.body;
      if (status) report.status = status;
      if (priority) report.priority = priority;
      if (resolutionNote) report.resolutionNote = resolutionNote;
      if (status === 'Resolved' || status === 'Dismissed') report.resolvedAt = new Date().toISOString();

      return res.json({ success: true, report });
    }
  }

  // 6. Policies endpoints
  if (reqPath.startsWith('/api/policies')) {
    if (method === 'GET') {
      return res.json({ success: true, policies: mockPolicies });
    }
    if (method === 'POST') {
      const newPolicy = {
        _id: 'mock-policy-' + Math.random().toString(36).slice(2, 9),
        ...req.body,
        createdAt: new Date().toISOString()
      };
      mockPolicies.push(newPolicy);
      return res.status(201).json({ success: true, policy: newPolicy });
    }
  }

  // 7. Tenants endpoints
  if (reqPath.startsWith('/api/tenants')) {
    if (reqPath === '/api/tenants' || reqPath === '/api/tenants/') {
      if (method === 'GET') {
        return res.json({ success: true, tenants: mockTenants, total: mockTenants.length });
      }
      if (method === 'POST') {
        const { orgName } = req.body;
        const organizationId = orgName ? (orgName.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 8) + '-' + Date.now().toString().slice(-4)) : ('MOCK-' + Math.floor(1000 + Math.random()*9000));
        const newTenant = {
          _id: 'mock-tenant-' + Math.random().toString(36).slice(2, 9),
          organizationId,
          ...req.body,
          createdAt: new Date().toISOString()
        };
        mockTenants.push(newTenant);
        return res.status(201).json({ success: true, tenant: newTenant });
      }
    }

    // GET /api/tenants/:id/staff
    if (reqPath.endsWith('/staff') && method === 'GET') {
      const parts = reqPath.split('/');
      const tenantId = parts[parts.length - 2];
      const staffList = mockStaff.filter(s => String(s.tenantId) === String(tenantId));
      return res.json({ success: true, staff: staffList.length > 0 ? staffList : mockStaff });
    }

    // POST /api/tenants/:id/staff
    if (reqPath.endsWith('/staff') && method === 'POST') {
      const parts = reqPath.split('/');
      const tenantId = parts[parts.length - 2];
      const newStaff = {
        _id: 'mock-staff-' + Math.random().toString(36).slice(2, 9),
        tenantId,
        isActive: true,
        ...req.body,
        createdAt: new Date().toISOString()
      };
      mockStaff.push(newStaff);
      return res.status(201).json({ success: true, staff: newStaff });
    }

    // GET /api/tenants/:id
    const matchTenant = reqPath.match(/\/api\/tenants\/([a-f0-9A-Za-z-]+)$/);
    if (matchTenant && method === 'GET') {
      const tenantId = matchTenant[1];
      const tenant = mockTenants.find(t => String(t._id) === String(tenantId)) || mockTenants[0];
      const staffList = mockStaff.filter(s => String(s.tenantId) === String(tenantId));
      const recentReports = mockReports.filter(r => String(r.tenantId) === String(tenantId));
      return res.json({ success: true, tenant, staff: staffList, recentReports });
    }
  }

  // 8. Analytics endpoints
  if (reqPath.startsWith('/api/analytics') && method === 'GET') {
    if (reqPath === '/api/analytics/global') {
      return res.json({
        success: true,
        stats: {
          totalTenants: mockTenants.length,
          totalReports: mockReports.length,
          totalStaff: mockStaff.length,
          activeTenants: mockTenants.length
        },
        reportsByTenant: mockTenants.map(t => ({
          orgName: t.orgName,
          count: mockReports.filter(r => String(r.tenantId) === String(t._id)).length
        })),
        reportsBySector: [
          { _id: 'Academic', count: mockReports.filter(r => r.department === 'Computer Science' || r.department === 'MCA Programme').length || 2 },
          { _id: 'Corporate', count: mockReports.filter(r => r.department === 'Engineering' || r.department === 'Finance').length || 1 }
        ],
        recentActivity: [
          {
            staffId: { name: 'Super Admin', role: 'SuperAdmin' },
            action: 'Checked platform health',
            timestamp: new Date().toISOString()
          }
        ]
      });
    }

    return res.json({
      success: true,
      stats: {
        totalReports: mockReports.length,
        openReports: mockReports.filter(r => r.status === 'Open').length,
        resolvedReports: mockReports.filter(r => r.status === 'Resolved').length,
        urgentReports: mockReports.filter(r => r.isUrgent).length,
        staffCount: mockStaff.length,
        policyCount: mockPolicies.length,
        resolutionRate: mockReports.length > 0 ? Math.round((mockReports.filter(r => r.status === 'Resolved').length / mockReports.length) * 100) : 0,
        avgRedFlagScore: mockReports.length > 0 ? Math.round(mockReports.reduce((acc, r) => acc + (r.redFlagScore || 0), 0) / mockReports.length) : 0
      },
      byStatus: [
        { _id: 'Open', count: mockReports.filter(r => r.status === 'Open').length },
        { _id: 'Under Review', count: mockReports.filter(r => r.status === 'Under Review').length },
        { _id: 'In Investigation', count: mockReports.filter(r => r.status === 'In Investigation').length },
        { _id: 'Resolved', count: mockReports.filter(r => r.status === 'Resolved').length }
      ],
      byCategory: [
        { _id: 'Harassment', count: mockReports.filter(r => r.category === 'Harassment').length },
        { _id: 'Academic Dishonesty', count: mockReports.filter(r => r.category === 'Academic Dishonesty').length },
        { _id: 'Financial Fraud', count: mockReports.filter(r => r.category === 'Financial Fraud').length }
      ],
      byPriority: [
        { _id: 'Low', count: mockReports.filter(r => r.priority === 'Low').length },
        { _id: 'Medium', count: mockReports.filter(r => r.priority === 'Medium').length },
        { _id: 'High', count: mockReports.filter(r => r.priority === 'High').length },
        { _id: 'Critical', count: mockReports.filter(r => r.priority === 'Critical').length }
      ],
      recentReports: mockReports.slice(0, 5),
      monthlyTrend: [
        { _id: { year: 2026, month: 4 }, count: mockReports.length }
      ]
    });
  }

  // 9. Staff endpoints
  if (reqPath.startsWith('/api/staff')) {
    if (method === 'GET') {
      return res.json({ success: true, staff: mockStaff });
    }
    if (method === 'POST') {
      const newStaff = {
        _id: 'mock-staff-' + Math.random().toString(36).slice(2, 9),
        ...req.body,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      mockStaff.push(newStaff);
      return res.status(201).json({ success: true, staff: newStaff });
    }
  }

  // Inquiry endpoints
  if (reqPath.startsWith('/api/inquiries')) {
    if (method === 'POST') {
      const newInquiry = {
        _id: 'mock-inquiry-' + Math.random().toString(36).slice(2, 9),
        orgName: req.body.orgName,
        contactName: req.body.contactName,
        workEmail: req.body.workEmail,
        message: req.body.message,
        createdAt: new Date().toISOString()
      };
      mockInquiries.push(newInquiry);
      return res.status(201).json({ success: true, message: 'Inquiry submitted successfully', inquiry: newInquiry });
    }
    if (method === 'GET') {
      return res.json({ success: true, inquiries: mockInquiries });
    }
  }

  // 10. Chat/Conversation endpoints
  if (reqPath.startsWith('/api/conversations')) {
    const match = reqPath.match(/\/api\/conversations\/([a-f0-9A-Za-z-]+)/);
    const reportId = match ? match[1] : null;

    if (method === 'GET') {
      const report = mockReports.find(r => r._id === reportId || r.trackingId === reportId) || mockReports[0];
      const msgs = mockConversations.filter(c => String(c.reportId) === String(report._id));
      return res.json({
        success: true,
        messages: msgs,
        reportId: report._id,
        trackingId: report.trackingId
      });
    }

    if (method === 'POST') {
      const { message } = req.body;
      if (!message?.trim()) return res.status(400).json({ error: 'Message cannot be empty.' });

      const report = mockReports.find(r => r._id === reportId || r.trackingId === reportId);
      if (!report) return res.status(404).json({ error: 'Report not found.' });

      let senderType = 'Anonymous';
      let senderId = null;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const token = authHeader.split(' ')[1];
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'civicshield_super_secret_jwt_2024_change_in_production_min32chars');
          if (decoded.userType === 'staff') {
            senderType = 'Staff';
            senderId = decoded.id;
          } else if (decoded.userType === 'reporter') {
            senderType = 'Reporter';
            senderId = decoded.id;
          }
        } catch (e) {}
      }

      // Generate mock/real AI response draft
      let aiDraftedResponse = null;
      if (senderType !== 'Staff') {
        try {
          aiDraftedResponse = await getChatResponse(
            `A whistleblower sent this message about their case: "${message}". Draft a professional, empathetic response that acknowledges their message and provides next steps. Keep it under 100 words.`,
            [], []
          );
        } catch (err) {
          aiDraftedResponse = "This is a mock AI draft response acknowledging your concern.";
        }
      }

      const newMsg = {
        _id: 'mock-msg-' + Math.random().toString(36).slice(2, 9),
        reportId: report._id,
        tenantId: report.tenantId || '60c72b2f9b1d8b3a4c8e1a10',
        senderType,
        senderId: senderType === 'Staff' ? { _id: senderId, name: 'Mr. B Jyoti', role: 'OrgAdmin' } : null,
        message,
        encryptedMessage: message,
        aiDraftedResponse,
        isApprovedByHuman: false,
        createdAt: new Date().toISOString()
      };
      mockConversations.push(newMsg);
      return res.status(201).json({ success: true, message: newMsg });
    }

    if (method === 'PATCH' && reqPath.includes('/approve-ai')) {
      const matchApprove = reqPath.match(/\/api\/conversations\/([a-f0-9A-Za-z-]+)\/approve-ai/);
      const msgId = matchApprove ? matchApprove[1] : null;
      const msg = mockConversations.find(c => c._id === msgId);
      if (!msg) return res.status(404).json({ error: 'Message not found.' });

      msg.isApprovedByHuman = true;
      return res.json({ success: true, message: msg });
    }
  }

  if (reqPath.startsWith('/api/chat')) {
    if (method === 'POST') {
      const { message, tenantId, history = [] } = req.body;
      if (!message || !message.trim())
        return res.status(400).json({ error: 'Message is required.' });

      // Format history
      const formattedHistory = history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      }));

      try {
        const response = await getChatResponse(message, mockPolicies, formattedHistory);
        return res.json({ success: true, response, timestamp: new Date() });
      } catch (error) {
        console.error('Mock Chat API error:', error.message);
        return res.status(500).json({ error: 'Failed to get AI response. Please try again.' });
      }
    }
    if (method === 'GET') {
      if (reqPath === '/api/chat/tenants') {
        return res.json({ success: true, tenants: mockTenants });
      }
      return res.json({ success: true, messages: [] });
    }
  }

  // If request is not matched or handled, return mock 404 or success
  return res.json({ success: true, message: 'Mock response for unhandled endpoint' });
};

