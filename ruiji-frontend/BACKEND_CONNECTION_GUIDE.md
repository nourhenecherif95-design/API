# 🔌 Portal Pages - Backend Connection Guide

## Current Issue

Your frontend is trying to connect to `http://localhost:3000/api/portal/pages` but the backend server is either:
1. **Not running** (connection refused)
2. **Running on a different port**
3. **Doesn't have the portal endpoints implemented yet**

## Solution Options

### Option 1: Start Your Backend Server

If you have a backend server, start it on port 3000:

```bash
# Navigate to your backend project
cd ../backend-folder

# Start the server
npm start
# or
node server.js
# or whatever command your backend uses
```

Make sure it's running on **port 3000**.

### Option 2: Change Backend URL

If your backend runs on a different port, update `.env`:

```bash
# Copy .env.example if you haven't
cp .env.example .env

# Edit .env and change the API URL
VITE_API_URL=http://localhost:YOUR_PORT
```

For example, if backend is on port 5000:
```
VITE_API_URL=http://localhost:5000
```

Then restart the frontend:
```bash
npm run dev
```

### Option 3: Use Mock Data for Testing (No Backend Needed)

If you want to test the UI without a backend, I can add mock data. This will let you see how the interface works.

Would you like me to add mock mode?

## Check If Backend Is Running

### Test with curl (Command Prompt/PowerShell):
```bash
curl http://localhost:3000/api/portal/pages
```

**Expected responses:**
- ✅ `[]` or `{ "pages": [] }` - Backend is running ✓
- ❌ Connection refused - Backend not running
- ❌ 404 Not Found - Endpoint not implemented yet

### Test in Browser:
Open: `http://localhost:3000/api/portal/pages`

## Backend Implementation Needed

Your backend needs to implement these endpoints:

### 1. GET /api/portal/pages

**Express.js Example:**
```javascript
const express = require('express');
const router = express.Router();

// In-memory storage (replace with database)
let portalPages = [];

// GET all portal pages
router.get('/portal/pages', (req, res) => {
  console.log('GET /api/portal/pages');
  res.json(portalPages); // Returns [] if empty
});

// POST create new page
router.post('/portal/pages', (req, res) => {
  const { name, slug, content, template } = req.body;
  
  // Validate required fields
  if (!name || !slug || !content) {
    return res.status(400).json({ 
      error: 'Name, slug, and content are required' 
    });
  }
  
  const newPage = {
    id: Date.now().toString(),
    name,
    slug,
    content,
    template: template || 'default',
    published: false,
    publishedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  portalPages.push(newPage);
  console.log('POST /api/portal/pages - Created:', newPage);
  res.status(201).json(newPage);
});

// PUT update page
router.put('/portal/pages/:id', (req, res) => {
  const { id } = req.params;
  const { name, slug, content, template } = req.body;
  
  const pageIndex = portalPages.findIndex(p => p.id === id);
  if (pageIndex === -1) {
    return res.status(404).json({ error: 'Page not found' });
  }
  
  portalPages[pageIndex] = {
    ...portalPages[pageIndex],
    name: name || portalPages[pageIndex].name,
    slug: slug || portalPages[pageIndex].slug,
    content: content || portalPages[pageIndex].content,
    template: template || portalPages[pageIndex].template,
    updatedAt: new Date().toISOString()
  };
  
  console.log('PUT /api/portal/pages/' + id);
  res.json(portalPages[pageIndex]);
});

// PATCH publish/unpublish
router.patch('/portal/pages/:id/publish', (req, res) => {
  const { id } = req.params;
  
  const pageIndex = portalPages.findIndex(p => p.id === id);
  if (pageIndex === -1) {
    return res.status(404).json({ error: 'Page not found' });
  }
  
  portalPages[pageIndex].published = !portalPages[pageIndex].published;
  portalPages[pageIndex].publishedAt = portalPages[pageIndex].published 
    ? new Date().toISOString() 
    : null;
  portalPages[pageIndex].updatedAt = new Date().toISOString();
  
  console.log('PATCH /api/portal/pages/' + id + '/publish');
  res.json(portalPages[pageIndex]);
});

// DELETE page (optional)
router.delete('/portal/pages/:id', (req, res) => {
  const { id } = req.params;
  const pageIndex = portalPages.findIndex(p => p.id === id);
  
  if (pageIndex === -1) {
    return res.status(404).json({ error: 'Page not found' });
  }
  
  portalPages.splice(pageIndex, 1);
  console.log('DELETE /api/portal/pages/' + id);
  res.status(204).send();
});

module.exports = router;
```

### Complete Backend Server Example

Create a file `server.js` in your backend folder:

```javascript
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:4000',
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Add portal routes
const portalRoutes = require('./routes/portal');
app.use('/api', portalRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/portal/pages`);
});
```

## Quick Test Setup

### Minimal Backend (5 minutes setup):

1. **Create folder structure:**
```
backend/
├── package.json
├── server.js
└── routes/
    └── portal.js
```

2. **Initialize:**
```bash
mkdir backend
cd backend
npm init -y
npm install express cors body-parser
```

3. **Create files:**
   - Copy the route code above into `routes/portal.js`
   - Copy the server code into `server.js`

4. **Start:**
```bash
node server.js
```

5. **Test:**
   - Open browser: `http://localhost:3000/api/portal/pages`
   - Should see: `[]`
   - Then try frontend at `http://localhost:4000/portal`

## Debugging Steps

### 1. Check Backend Status
```bash
# Windows PowerShell
netstat -ano | findstr :3000

# Should show LISTENING if backend is running
```

### 2. Check Frontend Configuration
```bash
# In your terminal where frontend runs
cat .env
# Should show: VITE_API_URL=http://localhost:3000
```

### 3. Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Refresh portal page
4. Look for `/api/portal/pages` request
5. Check status code and response

### 4. Console Logs
You should see in console:
```
Error fetching pages: AxiosError: Network Error
```
This means backend is not running.

Once backend is running:
```
Fetched pages: []
```

## CORS Configuration

Make sure your backend has CORS enabled:

```javascript
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:4000', // Your frontend
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

## What You Need to Do Now

### Choose one:

**A) Have a backend?**
- Start it on port 3000 (or update .env)
- Make sure portal endpoints are implemented
- Come back and test again

**B) No backend yet?**
- Tell me and I'll create a complete mock backend
- Or use the Express.js example above
- Takes about 5-10 minutes to set up

**C) Just testing UI?**
- I can add mock data mode to the frontend
- Will simulate API calls with fake data
- Lets you test the interface

Let me know which option you prefer! 🚀

---

**Created**: March 7, 2026  
**Issue**: Backend server not running or not configured  
**Status**: Awaiting backend setup
