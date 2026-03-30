# Quick Start - Connect Frontend to Backend

## 🚀 Steps to Connect Your Backend

### Step 1: Create Environment File

Copy the example environment file:
```bash
cp .env.example .env
```

### Step 2: Configure Backend URL

Edit `.env` file:
```env
# For development (backend running locally)
VITE_API_URL=http://localhost:3000

# For production (deployed backend)
# VITE_API_URL=https://api.yourapp.com
```

### Step 3: Start Your Backend

Make sure your backend is running on port 3000:
```bash
cd your-backend-folder
npm run dev
# or
node server.js
```

### Step 4: Start Frontend

```bash
npm run dev
```

The frontend will now be available at `http://localhost:4000`

### Step 5: Test the Connection

1. Open browser and go to `http://localhost:4000`
2. Login to the application
3. Navigate to "Mailing" in the sidebar
4. You should see the mailing dashboard with data from your backend

---

## ✅ What's Already Configured

### 1. Proxy Configuration
All `/api/*` requests are automatically forwarded to your backend:

```
Frontend (port 4000) 
  → /api/mailing/templates 
  → Backend (port 3000)/api/mailing/templates
```

### 2. Automatic Token Handling
JWT tokens are automatically attached to requests:
```javascript
Authorization: Bearer <your-jwt-token>
```

### 3. Error Handling
- 401 errors trigger automatic token refresh
- Network errors show user-friendly messages

---

## 🔍 Testing Each Endpoint

### Test Templates API
Open browser console (F12) and run:
```javascript
// Test list templates
fetch('/api/mailing/templates', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('accessToken')
  }
})
.then(res => res.json())
.then(data => console.log('Templates:', data))
.catch(err => console.error('Error:', err));
```

### Test Send Email
```javascript
// Test send email
fetch('/api/mailing/send', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('accessToken')
  },
  body: JSON.stringify({
    to: ['test@example.com'],
    subject: 'Test Email',
    body: 'This is a test email'
  })
})
.then(res => res.json())
.then(data => console.log('Send result:', data))
.catch(err => console.error('Error:', err));
```

---

## 🛠️ Troubleshooting

### Problem: "Cannot connect to backend"
**Solution:**
1. Check if backend is running: `curl http://localhost:3000/api/health`
2. Check firewall settings
3. Verify port 3000 is not blocked

### Problem: "CORS errors in console"
**Solution:**
The proxy should handle CORS, but if you see errors:
- Make sure you're using `/api` prefix in requests
- Check backend CORS configuration

### Problem: "401 Unauthorized"
**Solution:**
1. Make sure you're logged in
2. Check if token is in localStorage
3. Verify backend JWT secret matches

### Problem: "404 Not Found"
**Solution:**
1. Verify backend endpoints exist
2. Check if routes match exactly (case-sensitive)
3. Ensure no trailing slash issues

---

## 📝 Backend Checklist

Your backend should have:

- [ ] Authentication endpoints (`/api/auth/*`)
- [ ] Mailing endpoints (`/api/mailing/*`)
- [ ] JWT token validation
- [ ] CORS enabled (if not using proxy)
- [ ] Proper error responses

### Minimal Backend Structure

```
Backend (port 3000)
├── /api/auth/login          [POST]
├── /api/auth/refresh        [POST]
├── /api/mailing/templates   [GET, POST]
├── /api/mailing/templates/:id [PUT, DELETE]
├── /api/mailing/send        [POST]
├── /api/mailing/send/bulk   [POST]
├── /api/mailing/history     [GET]
└── /api/mailing/stats       [GET]
```

---

## 🌐 Production Deployment

When deploying to production:

1. **Update `.env.production`:**
   ```env
   VITE_API_URL=https://api.yourapp.com
   ```

2. **Build the app:**
   ```bash
   npm run build
   ```

3. **Deploy the `dist` folder** to your hosting service

4. **Configure CORS** on your backend to accept requests from your production domain

---

## 📞 Need Help?

Check these files for more details:
- `BACKEND_CONNECTION_GUIDE.md` - Complete API documentation
- `MAILING_IMPLEMENTATION.md` - Frontend features overview
- `vite.config.ts` - Proxy configuration
- `src/api/axios.ts` - API client setup

---

**Last Updated:** March 3, 2026  
**Status:** ✅ Ready for backend integration
