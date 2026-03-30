# 🚀 Complete Testing Example - Portal Pages

## Quick Start (5 minutes)

This example shows you how to test the Portal Pages feature with a real backend!

---

## Option 1: Mock Data Mode (Easiest - No Backend Needed)

### ✅ Already Enabled!

Just restart your frontend:

```bash
npm run dev
```

Then navigate to **Portal Pages** in the app.

**You'll see:**
- 2 sample pages
- Can test all UI features
- Changes don't persist after refresh

---

## Option 2: Real Backend (Complete Testing)

### Step 1: Install Backend Dependencies

Open a **NEW terminal** and run:

```bash
cd backend-example
npm install
```

This installs:
- `express` - Web server framework
- `cors` - Cross-Origin Resource Sharing
- `body-parser` - Parse JSON requests

### Step 2: Start Backend Server

In the same terminal:

```bash
npm start
```

You should see:
```
========================================
🚀 Portal Pages Backend Started!
📡 Server: http://localhost:3000
🔌 API: http://localhost:3000/api/portal/pages
✅ CORS enabled for: http://localhost:4000
========================================

Ready to accept requests from frontend...
```

### Step 3: Update Frontend Configuration

Edit `.env` file in the frontend folder:

```bash
VITE_USE_MOCK_DATA=false
```

Or just delete the `.env` file entirely (it will use default API URL).

### Step 4: Restart Frontend

In your **original terminal** (where frontend is running):

```bash
# Stop current server (Ctrl+C)
npm run dev
```

### Step 5: Test in Browser

1. Open browser: `http://localhost:4000/portal`
2. Login to the app
3. Click **"Portal Pages"** in sidebar
4. You should see 2 pages loaded from the backend!

---

## What You Can Test

### With Mock Data:
- ✅ View pages
- ✅ Create new page (temporary)
- ✅ Edit page (temporary)
- ✅ Publish/unpublish (temporary)
- ❌ Data doesn't persist

### With Real Backend:
- ✅ View pages
- ✅ Create new page (saved!)
- ✅ Edit page (saved!)
- ✅ Publish/unpublish (saved!)
- ✅ Delete page (removed!)
- ✅ Data persists until you restart backend

---

## Testing Checklist

### 1. View Pages List
- [ ] Navigate to Portal Pages
- [ ] See 2 pre-loaded pages
- [ ] Check columns: Name, Slug, Template, Status, Published At, Actions

### 2. Create New Page
- [ ] Click "New Page" button
- [ ] Fill form:
  - Name: `Test Page`
  - Slug: `test-page`
  - Template: `default`
  - Content: `<h1>Test</h1><p>This is a test page</p>`
- [ ] Click "Create"
- [ ] See success toast
- [ ] New page appears in table

### 3. Edit Page
- [ ] Click Edit icon on any page
- [ ] Change the name or content
- [ ] Click "Update"
- [ ] See changes reflected in table

### 4. Publish/Unpublish
- [ ] Click Eye icon on "Draft" page
- [ ] Badge changes to green "Published"
- [ ] Click again to unpublish
- [ ] Badge changes back to gray "Draft"

### 5. Delete Page
- [ ] Click Trash icon
- [ ] Confirm deletion
- [ ] Page disappears from table

---

## Console Output Examples

### Backend Terminal (when backend is running):

```
📋 GET /api/portal/pages
Returning 2 pages

📝 POST /api/portal/pages
Received: { name: 'Test Page', slug: 'test-page', ... }
✅ Created new page: 1709823456789

✏️ PUT /api/portal/pages/1
Received: { name: 'Updated Name', ... }
✅ Updated page: 1

📢 PATCH /api/portal/pages/1/publish
✅ Published page: 1

🗑️ DELETE /api/portal/pages/2
✅ Deleted page: 2
```

### Frontend Console (in browser DevTools):

```
📡 Fetching from real API...
Fetched pages: Array(2) [...]
```

---

## Troubleshooting

### Problem: Backend won't start

**Solution:**
```bash
# Make sure you're in the right folder
cd backend-example

# Install dependencies
npm install

# Try again
npm start
```

### Problem: Frontend can't connect to backend

**Check:**
1. Backend is running on port 3000
2. `.env` has `VITE_API_URL=http://localhost:3000`
3. CORS is enabled (it is by default in our backend)

### Problem: Still getting network errors

**Solutions:**
- Use mock data instead: `VITE_USE_MOCK_DATA=true`
- Or check if port 3000 is already in use
- Try changing backend port to 3001 in `server.js`

---

## File Structure

```
ruiji-frontend/
├── .env                          # VITE_USE_MOCK_DATA=true/false
├── src/
│   ├── api/
│   │   └── portalApi.ts         # API calls
│   ├── pages/
│   │   └── PortalPagesPage.tsx  # Main UI component
│   └── types/
│       └── index.ts             # TypeScript types
└── backend-example/
    ├── package.json             # Backend dependencies
    └── server.js                # Backend server code
```

---

## API Endpoints Reference

| Method | Endpoint | Description | Example Response |
|--------|----------|-------------|------------------|
| GET | `/api/portal/pages` | List all pages | `[{id:1, name:"Welcome", ...}]` |
| POST | `/api/portal/pages` | Create page | `{id:3, name:"New", ...}` |
| PUT | `/api/portal/pages/:id` | Update page | `{id:1, name:"Updated", ...}` |
| PATCH | `/api/portal/pages/:id/publish` | Toggle publish | `{id:1, published:true, ...}` |
| DELETE | `/api/portal/pages/:id` | Delete page | `204 No Content` |

---

## Quick Commands Summary

### Start Everything:

**Terminal 1 (Backend):**
```bash
cd backend-example
npm install
npm start
```

**Terminal 2 (Frontend):**
```bash
npm run dev
```

### Switch to Mock Mode:
```bash
# Edit .env
VITE_USE_MOCK_DATA=true

# Restart frontend
npm run dev
```

### Switch to Real Backend:
```bash
# Edit .env
VITE_USE_MOCK_DATA=false

# Make sure backend is running
# Then restart frontend
npm run dev
```

---

## Next Steps

After testing:

1. **Keep Mock Mode** for quick UI testing
2. **Use Real Backend** for full functionality testing
3. **Deploy Backend** to your production server
4. **Connect Database** instead of in-memory storage
5. **Add Authentication** middleware to protect endpoints

---

**Happy Testing!** 🎉

Choose your mode and start testing in 2 minutes!
