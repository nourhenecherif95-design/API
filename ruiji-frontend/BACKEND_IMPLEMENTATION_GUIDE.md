# 🔧 BACKEND IMPLEMENTATION GUIDE - Mailing System

**Target:** Connect frontend to real backend  
**Frontend Ready:** ✅ All endpoints configured  
**Date:** March 3, 2026

---

## 📋 WHAT THE FRONTEND EXPECTS

### Frontend Configuration

```typescript
// File: src/api/axios.ts
const API_BASE_URL = 'http://localhost:3000'; // ← Change this in .env
const USE_MOCK = false; // ← Change this when backend is ready
```

### Required Backend Endpoints

The frontend calls these **9 endpoints**:

```
1. POST   /api/mailing/templates      - Create template
2. GET    /api/mailing/templates      - List templates
3. PUT    /api/mailing/templates/:id  - Update template
4. DELETE /api/mailing/templates/:id  - Delete template
5. GET    /api/mailing/templates/:id  - Get single template
6. POST   /api/mailing/send           - Send email
7. POST   /api/mailing/send/bulk      - Bulk send
8. GET    /api/mailing/history        - Get history
9. GET    /api/mailing/stats          - Get statistics
```

---

## 🎯 MINIMUM BACKEND REQUIREMENTS

### Option 1: Quick Test Backend (Node.js + Express)

Create a simple backend just for testing:

#### 1. Initialize Project

```bash
mkdir mailing-backend
cd mailing-backend
npm init -y
npm install express cors body-parser uuid
```

#### 2. Create `server.js`

```javascript
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Mock database
let templates = [
  {
    id: '1',
    name: 'Welcome Email',
    subject: 'Welcome to NetWatch!',
    body: 'Hello {userName},\n\nWelcome to NetWatch!',
    variables: ['userName'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let emailHistory = [];

// Routes

// 1. Create Template
app.post('/api/mailing/templates', (req, res) => {
  const { name, subject, body, variables } = req.body;
  const newTemplate = {
    id: uuidv4(),
    name,
    subject,
    body,
    variables: variables || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  templates.push(newTemplate);
  res.status(201).json(newTemplate);
});

// 2. List Templates
app.get('/api/mailing/templates', (req, res) => {
  res.json({
    templates,
    total: templates.length,
  });
});

// 3. Update Template
app.put('/api/mailing/templates/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const template = templates.find(t => t.id === id);
  
  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }
  
  Object.assign(template, updates, { updatedAt: new Date().toISOString() });
  res.json(template);
});

// 4. Delete Template
app.delete('/api/mailing/templates/:id', (req, res) => {
  const { id } = req.params;
  const index = templates.findIndex(t => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Template not found' });
  }
  
  templates.splice(index, 1);
  res.json({ message: 'Template deleted successfully' });
});

// 5. Get Single Template
app.get('/api/mailing/templates/:id', (req, res) => {
  const { id } = req.params;
  const template = templates.find(t => t.id === id);
  
  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }
  
  res.json(template);
});

// 6. Send Email
app.post('/api/mailing/send', (req, res) => {
  const { templateId, to, cc, bcc, subject, body, variables } = req.body;
  
  const emailId = uuidv4();
  const template = templates.find(t => t.id === templateId);
  
  const historyItem = {
    id: emailId,
    templateId,
    templateName: template ? template.name : undefined,
    to,
    cc,
    bcc,
    subject: subject || template?.subject || 'No Subject',
    status: 'sent',
    sentAt: new Date().toISOString(),
  };
  
  emailHistory.unshift(historyItem);
  
  console.log('📧 Email sent:', { to, subject });
  
  res.json({
    message: 'Email sent successfully',
    emailId,
  });
});

// 7. Bulk Send
app.post('/api/mailing/send/bulk', (req, res) => {
  const { templateId, recipients } = req.body;
  
  let sent = 0;
  const template = templates.find(t => t.id === templateId);
  
  recipients.forEach(recipient => {
    const emailId = uuidv4();
    const historyItem = {
      id: emailId,
      templateId,
      templateName: template?.name,
      to: [recipient.email],
      subject: template?.subject || 'Bulk Email',
      status: 'sent',
      sentAt: new Date().toISOString(),
    };
    emailHistory.unshift(historyItem);
    sent++;
  });
  
  console.log(`📧 Bulk email sent to ${sent} recipients`);
  
  res.json({
    message: 'Bulk email sent successfully',
    totalSent: sent,
  });
});

// 8. Get History
app.get('/api/mailing/history', (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  
  let filtered = emailHistory;
  if (status) {
    filtered = filtered.filter(h => h.status === status);
  }
  
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + parseInt(limit));
  
  res.json({
    history: paginated,
    total: filtered.length,
    page: parseInt(page),
    limit: parseInt(limit),
  });
});

// 9. Get Stats
app.get('/api/mailing/stats', (req, res) => {
  const { startDate, endDate } = req.query;
  
  let filtered = emailHistory;
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    filtered = filtered.filter(h => {
      const date = new Date(h.sentAt);
      return date >= start && date <= end;
    });
  }
  
  const totalSent = filtered.filter(h => h.status === 'sent').length;
  const totalFailed = filtered.filter(h => h.status === 'failed').length;
  const totalOpened = filtered.filter(h => h.openedAt).length;
  const totalClicked = filtered.filter(h => h.clickedAt).length;
  
  res.json({
    totalSent,
    totalOpened,
    totalClicked,
    totalFailed,
    openRate: totalSent > 0 ? (totalOpened / totalSent) * 100 : 0,
    clickRate: totalSent > 0 ? (totalClicked / totalSent) * 100 : 0,
    failureRate: totalSent > 0 ? (totalFailed / totalSent) * 100 : 0,
    period: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      end: new Date().toISOString(),
    },
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Mailing Backend running on http://localhost:${PORT}`);
  console.log(`📧 Try: http://localhost:${PORT}/api/mailing/templates`);
});
```

#### 3. Run Backend

```bash
node server.js
```

**Expected Output:**
```
🚀 Mailing Backend running on http://localhost:3000
📧 Try: http://localhost:3000/api/mailing/templates
```

---

## 🔌 CONNECT FRONTEND TO BACKEND

### Step 1: Disable Mock Mode

In your frontend code, change these files:

**File: `src/api/authApi.ts`**
```typescript
const USE_MOCK = false; // ← Change from true to false
```

**File: `src/api/mailingApi.ts`**
```typescript
const USE_MOCK = false; // ← Change from true to false
```

### Step 2: Update Environment Variable

**File: `.env`**
```env
VITE_API_URL=http://localhost:3000
```

### Step 3: Restart Frontend

```bash
npm run dev
```

### Step 4: Test Connection

1. Open browser: http://localhost:4001/mailing
2. Login with: admin@netwatch.io / admin123
3. Navigate to Mailing
4. You should see data from backend!

---

## 🗄️ DATABASE INTEGRATION (Optional)

If you want to use a real database:

### MongoDB Example

#### 1. Install Mongoose

```bash
npm install mongoose
```

#### 2. Create Models

**File: `models/Template.js`**
```javascript
const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: String,
  subject: String,
  body: String,
  variables: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Template', templateSchema);
```

**File: `models/EmailHistory.js`**
```javascript
const mongoose = require('mongoose');

const emailHistorySchema = new mongoose.Schema({
  templateId: String,
  templateName: String,
  to: [String],
  cc: [String],
  bcc: [String],
  subject: String,
  status: { type: String, enum: ['sent', 'failed', 'pending'] },
  sentAt: { type: Date, default: Date.now },
  openedAt: Date,
  clickedAt: Date,
});

module.exports = mongoose.model('EmailHistory', emailHistorySchema);
```

#### 3. Update Routes to Use Database

Replace array operations with MongoDB queries:

```javascript
const Template = require('./models/Template');
const EmailHistory = require('./models/EmailHistory');

// List Templates
app.get('/api/mailing/templates', async (req, res) => {
  const templates = await Template.find().sort({ createdAt: -1 });
  res.json({
    templates,
    total: templates.length,
  });
});

// Create Template
app.post('/api/mailing/templates', async (req, res) => {
  const template = new Template(req.body);
  await template.save();
  res.status(201).json(template);
});

// Similar updates for other endpoints...
```

---

## 📦 COMPLETE BACKEND STRUCTURE

Recommended project structure:

```
backend/
├── src/
│   ├── controllers/
│   │   └── mailingController.js    # All route handlers
│   ├── routes/
│   │   └── mailing.routes.js       # Route definitions
│   ├── models/
│   │   ├── Template.js             # Template model
│   │   └── EmailHistory.js         # Email history model
│   ├── middleware/
│   │   ├── auth.js                 # JWT authentication
│   │   └── validation.js           # Input validation
│   ├── config/
│   │   └── database.js             # Database connection
│   └── server.js                   # Main entry point
├── .env                            # Environment variables
└── package.json
```

---

## 🔐 ADD AUTHENTICATION (Recommended)

### Add JWT Middleware

**File: `middleware/auth.js`**
```javascript
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'your-secret-key'; // Store in .env

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

module.exports = authenticateToken;
```

### Apply to Routes

```javascript
const authenticateToken = require('./middleware/auth');

// Protect all mailing routes
app.use('/api/mailing', authenticateToken);

app.post('/api/mailing/templates', createTemplate);
app.get('/api/mailing/templates', listTemplates);
// ... etc
```

---

## ✅ BACKEND CHECKLIST

### Minimum Viable Backend

- [x] Express server setup
- [x] CORS enabled
- [ ] All 9 endpoints implemented
- [ ] In-memory storage (for testing)
- [ ] Proper error handling
- [ ] JSON responses match frontend expectations

### Production Backend

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Authentication middleware (JWT)
- [ ] Input validation
- [ ] Rate limiting
- [ ] Error logging
- [ ] Email service integration (SMTP/SendGrid)
- [ ] Environment variables
- [ ] HTTPS support

---

## 🧪 TEST YOUR BACKEND

### Using cURL

```bash
# Test 1: List Templates (should return empty initially)
curl http://localhost:3000/api/mailing/templates

# Test 2: Create Template
curl -X POST http://localhost:3000/api/mailing/templates \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Template",
    "subject": "Hello",
    "body": "Test body",
    "variables": ["userName"]
  }'

# Test 3: Get Stats
curl http://localhost:3000/api/mailing/stats

# Test 4: Get History
curl "http://localhost:3000/api/mailing/history?limit=10"
```

### Using Postman

Import this collection:

```json
{
  "info": {
    "name": "Mailing API"
  },
  "item": [
    {
      "name": "List Templates",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/mailing/templates"
      }
    },
    {
      "name": "Get Stats",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/mailing/stats"
      }
    }
  ]
}
```

---

## 🚨 COMMON ISSUES & SOLUTIONS

### Issue 1: CORS Error

**Error:** "Access-Control-Allow-Origin header missing"

**Solution:** Make sure CORS is enabled in backend:
```javascript
const cors = require('cors');
app.use(cors());
```

### Issue 2: 404 Not Found

**Error:** Frontend gets 404 on all requests

**Solution:** Check:
1. Backend is running on port 3000
2. Routes are `/api/mailing/*` (not just `/mailing/*`)
3. Frontend `.env` has correct URL

### Issue 3: Data Format Mismatch

**Error:** Frontend shows errors or blank data

**Solution:** Ensure backend responses match expected format:
```javascript
// List Templates response MUST have:
{
  templates: [...],
  total: number
}

// Stats response MUST have:
{
  totalSent: number,
  totalOpened: number,
  totalClicked: number,
  totalFailed: number,
  openRate: number,
  clickRate: number,
  failureRate: number,
  period: { start, end }
}
```

---

## 📞 QUICK START COMMANDS

### Start Simple Backend

```bash
# Terminal 1 - Backend
cd mailing-backend
node server.js

# Terminal 2 - Frontend
cd ruiji-frontend
npm run dev
```

### Verify Connection

1. Backend logs should show: `🚀 Mailing Backend running on http://localhost:3000`
2. Frontend console should show: API calls without errors
3. Mailing page should display data

---

## 🎯 NEXT STEPS

1. **Start with simple backend** (in-memory storage)
2. **Test all endpoints** with Postman
3. **Connect frontend** by setting `USE_MOCK = false`
4. **Verify everything works**
5. **Add database** for persistence
6. **Add authentication** for security
7. **Deploy to production**

---

**Summary:** The quick test backend above is enough to get started immediately! 🚀
