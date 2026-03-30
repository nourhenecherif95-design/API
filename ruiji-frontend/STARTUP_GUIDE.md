# 🚀 Complete Startup Guide - Frontend + Backend

## ⚠️ Current Issue

Your frontend is working but **backend is not running**, causing login to fail with 404 errors.

**Error:**
```
POST http://localhost:3000/auth/login 404 (Not Found)
Login failed: AxiosError: Request failed with status code 404
```

---

## ✅ Solution: Start Both Servers

You need to run **TWO separate terminals**:

### Terminal 1: Backend Server (NestJS)

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

**Expected Output:**
```
[Nest] XXXXX  - DD/MM/YYYY, HH:MM:SS AM     LOG     Nest application successfully started
[Nest] XXXXX  - DD/MM/YYYY, HH:MM:SS AM     LOG     Routes registered (GraphQL)
[Nest] XXXXX  - DD/MM/YYYY, HH:MM:SS AM     LOG     Application ready to accept requests
```

Backend will be available at: **http://localhost:3000**

---

### Terminal 2: Frontend Server (Vite + React)

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

**Expected Output:**
```
VITE v5.4.19  ready in XXX ms

➜  Local:   http://localhost:4000/
➜  Network: use --host to expose
```

Frontend will be available at: **http://localhost:4000**

---

## 📋 Step-by-Step Instructions

### Step 1: Verify Backend Dependencies

In the backend folder:
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"

# Check if node_modules exists
ls node_modules

# If not, install dependencies
npm install
```

### Step 2: Start Backend

```bash
npm run start:dev
```

Wait until you see:
```
Nest application successfully started
```

**Keep this terminal running!**

### Step 3: Start Frontend

Open a **NEW terminal** and run:
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

Wait until you see:
```
ready in XXX ms
```

### Step 4: Test Login

1. Open browser: `http://localhost:4000`
2. You should see the login page
3. Try logging in with credentials
4. Should work now! ✅

---

## 🔍 Troubleshooting

### Problem: Backend won't start - Port 3000 already in use

**Solution 1: Kill the process**

```bash
# Find what's using port 3000
netstat -ano | findstr :3000

# Kill it (replace PID with the actual number from above command)
taskkill /PID <PID> /F
```

**Solution 2: Use different port**

Create `.env` in backend folder:
```
PORT=3001
```

Update frontend `.env`:
```
VITE_API_URL=http://localhost:3001
```

Then restart both servers.

---

### Problem: Still getting 404 on login

**Check these:**

1. **Is backend running?**
   ```bash
   # In browser, visit:
   http://localhost:3000
   
   # Should return something like:
   # {"message":"Hello World!"} or similar
   ```

2. **Is frontend configured correctly?**
   ```bash
   # Check .env file
   cat .env
   
   # Should show:
   VITE_API_URL=http://localhost:3000
   ```

3. **Does backend have auth endpoints?**
   ```bash
   # Check if auth module exists
   ls src/auth
   ```

---

### Problem: Frontend shows blank page or errors

**Solution: Clean reinstall**

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"

# Delete old files
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Clear cache
npm cache clean --force

# Reinstall
npm install

# Start
npm run dev
```

---

## 🎯 Quick Start Commands

Copy and paste these into **two separate terminals**:

### Terminal 1 (Backend):
```powershell
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

### Terminal 2 (Frontend):
```powershell
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

---

## ✅ Success Checklist

After starting both servers, verify:

- [ ] **Terminal 1** shows "Nest application successfully started"
- [ ] **Terminal 2** shows "ready in XXX ms"
- [ ] Can visit http://localhost:3000 and see backend response
- [ ] Can visit http://localhost:4000 and see login page
- [ ] Can login successfully (no 404 error)
- [ ] Can navigate to dashboard after login
- [ ] Can access Portal Pages without errors

---

## 🧪 Testing Portal Pages

Once everything is running:

### Option A: With Mock Data (Recommended for testing UI)

Your current `.env` already has:
```
VITE_USE_MOCK_DATA=true
```

Just navigate to: http://localhost:4000/portal

You'll see 2 sample pages immediately!

### Option B: With Real Backend

1. Edit `.env`:
   ```
   VITE_USE_MOCK_DATA=false
   ```

2. Restart frontend:
   ```bash
   npm run dev
   ```

3. Make sure backend is running in Terminal 1

4. Navigate to: http://localhost:4000/portal

---

## 📊 What Each Server Does

### Backend (Port 3000)
- ✅ Handles authentication (login/logout)
- ✅ Manages user data
- ✅ Stores portal pages
- ✅ Provides API for all features
- ✅ Database operations

### Frontend (Port 4000)
- ✅ Displays UI (login, dashboard, pages)
- ✅ Handles user interactions
- ✅ Makes API calls to backend
- ✅ Shows loading states
- ✅ Manages user session

---

## 🔄 Restart Procedure

If something goes wrong:

### 1. Stop Everything
- Press `Ctrl+C` in both terminals

### 2. Restart Backend First
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

Wait for success message.

### 3. Restart Frontend
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

Wait for ready message.

### 4. Refresh Browser
- Go to http://localhost:4000
- Try logging in again

---

## 💡 Pro Tips

1. **Keep both terminals open** - Don't close them while working
2. **Watch terminal outputs** - Errors will show there first
3. **Start backend first** - Frontend depends on it
4. **Use mock data for UI testing** - Faster, no backend needed
5. **Use real backend for integration testing** - Full functionality

---

## 🆘 Emergency Fix

If nothing works:

### Complete Reset:

```bash
# Backend
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm cache clean --force
npm install

# Frontend
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm cache clean --force
npm install
```

Then start both servers as normal.

---

## 📖 Additional Documentation

- **Quick Fix Guide:** [`QUICK_FIX_GUIDE.md`](QUICK_FIX_GUIDE.md)
- **Portal Pages Feature:** [`PORTAL_PAGES_FEATURE.md`](PORTAL_PAGES_FEATURE.md)
- **Testing Guide:** [`COMPLETE_TEST_EXAMPLE.md`](COMPLETE_TEST_EXAMPLE.md)
- **Mock Data Setup:** [`TEST_PORTAL_NOW.md`](TEST_PORTAL_NOW.md)

---

**Ready to Start!** 🚀

Start both servers and enjoy full functionality!
