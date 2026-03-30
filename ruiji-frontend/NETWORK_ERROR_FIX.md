# 🚨 Login Network Error - Immediate Fix

## ❌ Your Error: "Network Error" on Login

This means **frontend cannot reach backend at all**.

---

## ✅ Quick Diagnosis (30 seconds)

### Step 1: Check if Backend is Running

Open your browser and visit:
```
http://localhost:3000
```

**What do you see?**

- ✅ `{"message":"Hello World!"}` → Backend is running! Go to Step 2
- ❌ "Can't connect" or "Refused to connect" → Backend NOT running! Skip to Step 3

### Step 2: Check Swagger (API Docs)

Visit:
```
http://localhost:3000/api/docs
```

**What do you see?**

- ✅ Swagger UI page → Backend running, but login endpoint issue
- ❌ 404 Not Found → Backend has issues

### Step 3: Start Backend NOW!

If you can't access http://localhost:3000, your backend is NOT running!

**Open PowerShell and run:**
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

**Wait for this message:**
```
[Nest] XXXXX  - DD/MM/YYYY, HH:MM:SS AM     LOG     Nest application successfully started
Application is running on: http://localhost:3000/api
```

Then try login again!

---

## 🔧 Complete Fix Guide

### Scenario A: Backend Terminal Shows Errors

**Common errors:**

#### 1. Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Fix:**
```bash
# Find what's using port 3000
netstat -ano | findstr :3000

# Kill it (replace PID with actual number)
taskkill /PID <PID> /F

# Restart backend
npm run start:dev
```

#### 2. MongoDB Connection Failed
```
MongooseServerSelectionError: connect ECONNREFUSED
```

**Fix - Start MongoDB:**
```bash
net start MongoDB
```

If MongoDB not installed, install it from: https://www.mongodb.com/try/download/community

#### 3. Missing Dependencies
```
Error: Cannot find module...
```

**Fix:**
```bash
npm install
npm run start:dev
```

---

### Scenario B: Backend Starts But Still Can't Login

#### Check 1: Verify Backend URL

Your frontend `.env` should have:
```
VITE_API_URL=http://localhost:3000
```

Not:
```
VITE_API_URL=http://localhost:3000/api  # ❌ Wrong!
```

The `/api` prefix is added automatically by the app.

#### Check 2: Test Login Endpoint Directly

With backend running, test in browser:
```
http://localhost:3000/api/auth/login
```

Should return 405 (Method Not Allowed) because it expects POST request.

#### Check 3: Use Swagger to Test Login

1. Go to http://localhost:3000/api/docs
2. Find `POST /api/auth/login`
3. Click "Try it out"
4. Send:
   ```json
   {
     "email": "admin@ruiji.com",
     "password": "admin123"
   }
   ```
5. Click "Execute"

**If it works in Swagger but not frontend:**
- Frontend CORS issue (rare)
- Check browser console for specific error

**If it fails in Swagger too:**
- No users in database
- Create account first (see CREATE_ACCOUNTS.md)

---

## 🎯 Emergency Quick Start

### Open TWO terminals side by side:

**Terminal 1 (Backend):**
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

Watch for: "Nest application successfully started"

**Terminal 2 (Frontend - already running):**
```bash
# Should already be running on port 4000
# If not, run: npm run dev
```

### Then in Browser:

1. Visit: http://localhost:3000 (should see JSON response)
2. Visit: http://localhost:4000 (should see login page)
3. Try login again!

---

## 📊 Understanding Network Error

### What "Network Error" Means:

```
Frontend (Port 4000)
    ↓
Makes request to: http://localhost:3000/auth/login
    ↓
Backend (Port 3000) ← ❌ NOT RUNNING or NOT ACCESSIBLE
    ↓
Result: Network Error
```

### After Fix:

```
Frontend (Port 4000)
    ↓
Makes request to: http://localhost:3000/auth/login
    ↓
Backend (Port 3000) ← ✅ RUNNING
    ↓
Processes request
    ↓
Returns tokens
    ↓
Login successful! ✅
```

---

## 🧪 Verification Checklist

Before trying to login, verify:

- [ ] Can visit http://localhost:3000 and see JSON
- [ ] Can visit http://localhost:3000/api/docs and see Swagger
- [ ] Backend terminal shows no errors
- [ ] See "Nest application successfully started"
- [ ] Frontend running on http://localhost:4000
- [ ] No firewall blocking ports

---

## 💡 Common Scenarios

### Scenario 1: Never Started Backend

**You:** Only started frontend (`npm run dev`)

**Fix:**
```bash
# Open NEW terminal
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

Keep BOTH terminals open!

---

### Scenario 2: Backend Crashed

**You:** Started backend but it crashed

**Check:**
1. Is MongoDB running?
2. Are there error messages in backend terminal?
3. Did you install all dependencies?

**Fix:**
```bash
# Reinstall dependencies
npm install

# Make sure MongoDB is running
net start MongoDB

# Start backend again
npm run start:dev
```

---

### Scenario 3: Port Conflict

**You:** Get "EADDRINUSE" error

**Fix:**
```bash
# Method 1: Kill existing process
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Method 2: Use different port
# Create .env in backend folder:
PORT=3001

# Update frontend .env:
VITE_API_URL=http://localhost:3001
```

---

### Scenario 4: No Users Exist

**Backend is running** but login still fails with "User not found"

**Fix:** Create your first user!

**Option A - Via Swagger:**
1. Go to http://localhost:3000/api/docs
2. Find `POST /api/auth/sign-up`
3. Send:
   ```json
   {
     "name": "Admin",
     "email": "admin@ruiji.com",
     "password": "admin123"
   }
   ```
4. Then login with those credentials

**Option B - Via cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/sign-up ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Admin\",\"email\":\"admin@ruiji.com\",\"password\":\"admin123\"}"
```

---

## 🆘 Still Not Working?

### Full Diagnostic Commands:

**1. Check what's running:**
```bash
netstat -ano | findstr :3000
netstat -ano | findstr :4000
```

**2. Check MongoDB:**
```bash
net start | findstr MongoDB
```

**3. Test backend health:**
```bash
curl http://localhost:3000
```

**4. Check Node processes:**
```bash
tasklist | findstr node
```

---

## 🎉 Success Indicators

You'll know everything is working when:

✅ Backend terminal shows:
```
Nest application successfully started
Application is running on: http://localhost:3000/api
```

✅ Frontend terminal shows:
```
ready in XXX ms
Local:   http://localhost:4000/
```

✅ In browser:
- http://localhost:3000 returns JSON
- http://localhost:4000 shows login page
- Login works without errors!

---

## 📖 Related Guides

- **Create Accounts:** [`CREATE_ACCOUNTS.md`](CREATE_ACCOUNTS.md)
- **CORS/Login Fix:** [`CORS_LOGIN_FIX.md`](CORS_LOGIN_FIX.md)
- **Startup Guide:** [`STARTUP_GUIDE.md`](STARTUP_GUIDE.md)
- **Quick Fix:** [`QUICK_FIX_GUIDE.md`](QUICK_FIX_GUIDE.md)

---

## ⚡ One-Line Fix

Most of the time, this fixes it:

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend" && npm run start:dev
```

Then wait for "successfully started" message!

---

**Start Your Backend Now!** 🚀

Open terminal, run the command, and watch for success message!
