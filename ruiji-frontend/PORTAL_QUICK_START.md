# 🚀 Portal Pages - Quick Start Guide

## ✅ Implementation Status

**Frontend**: 100% Complete  
**Backend Integration**: Ready to Connect

## API Endpoints (Ready for Backend)

```
POST   /api/portal/pages           → Create page
GET    /api/portal/pages           → List all pages
PUT    /api/portal/pages/:id       → Update page
PATCH  /api/portal/pages/:id/publish → Publish page
```

## How to Test

### 1. Start the Frontend
```bash
npm run dev
```
The app will run on `http://localhost:4000`

### 2. Navigate to Portal Pages
- Login to the application
- Click **"Portal Pages"** in the sidebar
- You'll see the portal pages management interface

### 3. Test Each Operation

#### ✏️ Create a Page
1. Click **"New Page"** button
2. Fill in the form:
   - **Name**: "Welcome Page"
   - **Slug**: "welcome"
   - **Template**: "default" (optional)
   - **Content**: `<h1>Welcome!</h1><p>Accept terms to continue.</p>`
3. Click **"Create"**
4. Success toast should appear
5. Page should appear in the table

#### 👁️ View Pages
- The table automatically refreshes after creation
- All pages are displayed with their details
- Status shows as "Published" or "Draft"

#### ✏️ Edit a Page
1. Click the **Edit** (pencil) icon
2. Modify any field
3. Click **"Update"**
4. Changes should reflect in the table

#### 📢 Publish/Unpublish
1. Click the **Eye** icon to publish
2. Badge changes to green "Published"
3. Click again to unpublish (revert to draft)

#### 🗑️ Delete a Page
1. Click the **Trash** icon
2. Confirm deletion
3. Page disappears from table

## Backend Connection

### If Backend is Running on `http://localhost:3000`:

The frontend is already configured to proxy `/api` requests to your backend.

**Environment Setup:**
```bash
# Copy .env.example to .env
cp .env.example .env
```

Your `.env` should contain:
```
VITE_API_URL=http://localhost:3000
```

### Backend Requirements

Your backend needs to implement these endpoints:

```javascript
// Example Express.js implementation
const express = require('express');
const router = express.Router();

// POST /api/portal/pages - Create page
router.post('/portal/pages', async (req, res) => {
  const { name, slug, content, template } = req.body;
  // TODO: Implement creation logic
  const newPage = await db.portalPage.create({
    name, slug, content, template: template || 'default'
  });
  res.json(newPage);
});

// GET /api/portal/pages - List all pages
router.get('/portal/pages', async (req, res) => {
  const pages = await db.portalPage.findAll();
  res.json(pages);
});

// PUT /api/portal/pages/:id - Update page
router.put('/portal/pages/:id', async (req, res) => {
  const { id } = req.params;
  const { name, slug, content, template } = req.body;
  const page = await db.portalPage.findByPk(id);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  
  await page.update({ name, slug, content, template });
  res.json(page);
});

// PATCH /api/portal/pages/:id/publish - Toggle publish status
router.patch('/portal/pages/:id/publish', async (req, res) => {
  const { id } = req.params;
  const page = await db.portalPage.findByPk(id);
  if (!page) return res.status(404).json({ error: 'Page not found' });
  
  const published = !page.published;
  await page.update({ 
    published,
    publishedAt: published ? new Date() : null
  });
  res.json(page);
});

module.exports = router;
```

## Troubleshooting

### ❌ API Calls Failing
**Check:**
1. Backend server is running on port 3000
2. `.env` file exists with correct `VITE_API_URL`
3. CORS is enabled on backend
4. Authentication tokens are being sent

### 🔐 Authentication Errors (401)
**Solution:**
- Ensure you're logged in to the frontend
- Check that JWT tokens are in localStorage
- Backend should validate Bearer tokens

### 🌐 CORS Errors
**Backend Fix (Express.js):**
```javascript
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:4000',
  credentials: true
}));
```

### 📡 Network Tab Debugging
1. Open browser DevTools (F12)
2. Go to Network tab
3. Perform an action (create/edit page)
4. Check the request:
   - URL should be `http://localhost:4000/api/portal/pages`
   - Method should be POST/GET/PUT/PATCH
   - Request body should contain your data
   - Response should be JSON

## Expected Request/Response

### Create Page Example

**Request:**
```http
POST http://localhost:4000/api/portal/pages
Content-Type: application/json
Authorization: Bearer eyJhbGc...

{
  "name": "Terms & Conditions",
  "slug": "terms",
  "content": "<h1>Terms</h1><p>By using...</p>",
  "template": "modern"
}
```

**Response:**
```json
{
  "id": "abc123",
  "name": "Terms & Conditions",
  "slug": "terms",
  "content": "<h1>Terms</h1><p>By using...</p>",
  "template": "modern",
  "published": false,
  "publishedAt": null,
  "createdAt": "2026-03-07T10:00:00.000Z",
  "updatedAt": "2026-03-07T10:00:00.000Z"
}
```

## Files Reference

| File | Purpose |
|------|---------|
| `src/api/portalApi.ts` | API methods calling backend |
| `src/pages/PortalPagesPage.tsx` | UI component |
| `src/types/index.ts` | TypeScript interfaces |
| `src/App.tsx` | Route configuration |
| `src/layouts/AppSidebar.tsx` | Navigation menu |

## Documentation

- **Full Docs**: `PORTAL_PAGES_FEATURE.md`
- **Integration Guide**: `PORTAL_FRONTEND_COMPLETE.md`
- **Quick Start**: This file

---

**Ready to Deploy!** 🎉

Once your backend endpoints are ready, the frontend will automatically connect and work seamlessly.
