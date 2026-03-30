# 🚨 LOGIN FAILED - 3-Minute Fix Guide

## ⚡ Quick Fix (Do This NOW!)

### Step 1: Open Backend Terminal

Press `Windows + R`, type `powershell`, press Enter

### Step 2: Start Backend Server

Copy and paste this command:

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

### Step 3: Wait for Success Message

You should see:
```
[Nest] XXXXX  - DD/MM/YYYY, HH:MM:SS AM     LOG     
Nest application successfully started
Application is running on: http://localhost:3000/api
Swagger docs available at: http://localhost:3000/api/docs
```

### Step 4: Create Your First User

While backend is running, open browser:
```
http://localhost:3000/api/docs
```

1. Scroll to **POST /api/auth/sign-up**
2. Click **"Try it out"**
3. Fill in:
   ```json
   {
     "name": "Admin User",
     "email": "admin@ruiji.com",
     "password": "admin123"
   }
   ```
4. Click **"Execute"**
5. Should see response with your user data!

### Step 5: Login

Go to: http://localhost:4000/login

Use:
- **Email:** admin@ruiji.com
- **Password:** admin123

Click **"Sign In"** - Should work now! ✅

---

## 🔍 Still Not Working? Check These:

### ❌ Error: "Network Error" or "Failed to fetch"

**Problem:** Backend is NOT running!

**Solution:**
```bash
# Make sure you ran these commands:
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

**Verify:** Visit http://localhost:3000 - should see `{"message":"Hello World!"}`

---

### ❌ Error: "Invalid credentials" or "User not found"

**Problem:** No users exist in database!

**Solution:** Create a user first using Swagger (see Step 4 above)

---

### ❌ Error: Port 3000 already in use

**Problem:** Something else is using port 3000

**Solution:**
```bash
# Find what's using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Restart backend
npm run start:dev
```

---

### ❌ Error: MongoDB connection failed

**Problem:** MongoDB is not running

**Solution:**
```bash
# Start MongoDB
net start MongoDB

# If MongoDB not installed, download from:
# https://www.mongodb.com/try/download/community
```

Then restart backend:
```bash
npm run start:dev
```

---

## ✅ Complete Working Setup

### You need TWO things running:

**1. Backend (Port 3000)**
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

**2. Frontend (Port 4000)**
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

Keep BOTH terminals open!

---

## 🧪 Test Everything Works

### Test 1: Backend Health
Visit: http://localhost:3000
- ✅ Should see: `{"message":"Hello World!"}`

### Test 2: Swagger Docs
Visit: http://localhost:3000/api/docs
- ✅ Should see: API documentation page

### Test 3: Create User
In Swagger, use POST /api/auth/sign-up
- ✅ Should return user object with id, email, etc.

### Test 4: Login
In frontend, use credentials you just created
- ✅ Should redirect to dashboard

---

## 💡 Quick Reference

### Default Test Accounts (after creating via sign-up):

**Admin:**
- Email: admin@ruiji.com
- Password: admin123

**Manager:**
- Email: manager@ruiji.com
- Password: manager123

---

## 📋 Checklist Before Login

Before trying to login, make sure:

- [ ] Backend terminal shows "successfully started"
- [ ] Can visit http://localhost:3000 and see JSON
- [ ] Can visit http://localhost:3000/api/docs
- [ ] Created at least one user via Swagger sign-up
- [ ] Using correct email and password
- [ ] Frontend is running on http://localhost:4000

---

## 🆘 Emergency Reset

If nothing works:

### 1. Stop Everything
- Close all Node.js/PowerShell windows

### 2. Start Fresh
```bash
# Backend
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm install
npm run start:dev
```

### 3. Create New User
- Go to http://localhost:3000/api/docs
- Use POST /api/auth/sign-up
- Create admin@ruiji.com / admin123

### 4. Try Login
- Go to http://localhost:4000
- Login with new credentials

---

## 🎯 Most Common Mistake

**Mistake:** Only running frontend, not backend

**Correct:** Run BOTH:
- Terminal 1: `npm run start:dev` (backend)
- Terminal 2: `npm run dev` (frontend)

---

## 📖 More Help

Full guides available:
- [`NETWORK_ERROR_FIX.md`](NETWORK_ERROR_FIX.md) - Complete troubleshooting
- [`CREATE_ACCOUNTS.md`](CREATE_ACCOUNTS.md) - Account creation
- [`STARTUP_GUIDE.md`](STARTUP_GUIDE.md) - Startup procedure

---

**Start Backend → Create User → Login** 🚀

That's the sequence! Follow the 5 steps at the top!
