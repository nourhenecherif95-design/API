# 🔧 CORS & Login 404 Error - Quick Fix

## ❌ Your Current Issue

**Error Message:**
```
Login failed: AxiosError: Request failed with status code 404
POST http://localhost:3000/auth/login 404 (Not Found)
```

This is **NOT a CORS error** - it's a **"Backend Not Running"** error!

---

## ✅ The Real Problem

When you see 404 on login, it means:

1. ✅ **Frontend is working** - making the request correctly
2. ❌ **Backend is NOT running** - server not responding
3. ❌ **No connection to backend** - requests going nowhere

---

## 🚀 Solution: Start Your Backend

### Step 1: Open NEW Terminal

Press `Windows + R`, type `powershell`, press Enter

### Step 2: Navigate to Backend Folder

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
```

### Step 3: Start Backend Server

```bash
npm run start:dev
```

**Wait for this message:**
```
[Nest] XXXXX  - DD/MM/YYYY, HH:MM:SS AM     LOG     Nest application successfully started
Application is running on: http://localhost:3000/api
Swagger docs available at: http://localhost:3000/api/docs
```

### Step 4: Test Login Again

Go back to browser (http://localhost:4000) and try logging in again!

---

## 🔍 How to Verify Backend Is Running

### Method 1: Check Terminal

You should see in backend terminal:
```
Nest application successfully started
```

### Method 2: Visit Backend URL

Open browser and visit:
```
http://localhost:3000
```

Should return JSON like:
```json
{"message":"Hello World!"}
```

Or visit Swagger docs:
```
http://localhost:3000/api/docs
```

Should show API documentation page.

### Method 3: Test Login Endpoint Directly

Visit in browser:
```
http://localhost:3000/api/auth/login
```

Should return 405 (Method Not Allowed) because it expects POST request.

---

## 📊 Understanding the Error

### What's Happening:

**Before (Backend Not Running):**
```
Browser → Frontend (Port 4000) → Makes request → Backend (Port 3000)
                                                    ❌ NOT RUNNING
                                                    
Result: 404 Not Found
```

**After (Backend Running):**
```
Browser → Frontend (Port 4000) → Makes request → Backend (Port 3000)
                                                    ✅ RUNNING
                                                    
Result: Login processed ✅
```

---

## ⚠️ Common Mistakes

### ❌ Wrong: Thinking it's CORS

**Symptoms:**
- You see "404 Not Found"
- You think CORS is the issue

**Reality:**
- CORS errors look different (they mention "CORS policy")
- 404 means "server not found" or "endpoint doesn't exist"
- Your CORS is already configured correctly in backend

### ❌ Wrong: Using `npm run dev` in Backend

**Command:**
```bash
npm run dev  # ❌ Doesn't exist!
```

**Correct:**
```bash
npm run start:dev  # ✅ Works!
```

### ❌ Wrong: Closing Backend Terminal

Don't close the terminal where backend is running! Keep it open.

---

## 🎯 Quick Start Commands

### Terminal 1 (Backend):
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

**Keep this terminal OPEN and RUNNING!**

### Terminal 2 (Frontend):
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

**Already running for you!**

---

## 🧪 Testing After Starting Backend

### 1. Verify Backend is Running

Visit: http://localhost:3000/api/docs

Should see Swagger UI.

### 2. Test Login Endpoint

In Swagger UI:
1. Find `/api/auth/login`
2. Click "Try it out"
3. Fill in credentials
4. Click "Execute"
5. Should get successful response!

### 3. Test in Frontend

1. Go to http://localhost:4000
2. Enter email and password
3. Click "Sign In"
4. Should work now! ✅

---

## 💡 Pro Tips

### Tip 1: Use Two Terminals Side by Side

Open two PowerShell windows:
- Left: Backend (`npm run start:dev`)
- Right: Frontend (`npm run dev`)

Watch both for errors.

### Tip 2: Check Ports

Make sure:
- Backend on port **3000**
- Frontend on port **4000**

If ports conflict, change them:

**Backend:** Create `.env`
```
PORT=3001
```

**Frontend:** Update `.env`
```
VITE_API_URL=http://localhost:3001
```

### Tip 3: Mock Data for UI Testing

If backend won't start, use mock data:

Your `.env` already has:
```
VITE_USE_MOCK_DATA=true
```

So you can test Portal Pages without backend:
1. Navigate to: http://localhost:4000/portal
2. See sample pages

But for **login**, you NEED backend running!

---

## 🆘 Emergency Troubleshooting

### Problem: Port 3000 Already in Use

**Find what's using it:**
```bash
netstat -ano | findstr :3000
```

**Kill the process:**
```bash
taskkill /PID <PID_NUMBER> /F
```

**Or use different port:**
Create `.env` in backend folder:
```
PORT=3001
```

Update frontend `.env`:
```
VITE_API_URL=http://localhost:3001
```

---

### Problem: Backend Starts Then Crashes

**Check for these issues:**

1. **Missing dependencies:**
   ```bash
   npm install
   ```

2. **Database not connected:**
   - Check MongoDB is running
   - Check connection string in `.env`

3. **Port conflict:**
   - Change port as shown above

---

### Problem: Still Getting 404

**Double-check:**

1. ✅ Backend terminal shows "successfully started"
2. ✅ Can visit http://localhost:3000/api/docs
3. ✅ Frontend `.env` has correct URL
4. ✅ No typos in API calls

---

## 📋 Complete Startup Checklist

- [ ] Backend terminal open
- [ ] Ran `npm run start:dev` in backend folder
- [ ] See "Nest application successfully started"
- [ ] Can visit http://localhost:3000/api/docs
- [ ] Frontend terminal still running
- [ ] Can visit http://localhost:4000
- [ ] Try login - works! ✅

---

## 🎉 Success Indicators

**You'll know it works when:**

✅ Backend terminal shows no errors
✅ Can access Swagger docs
✅ Login form submits without 404
✅ Redirects to dashboard after login
✅ Can navigate to Portal Pages

---

## 📖 Related Documentation

- **Startup Guide:** [`STARTUP_GUIDE.md`](STARTUP_GUIDE.md)
- **Quick Fix:** [`QUICK_FIX_GUIDE.md`](QUICK_FIX_GUIDE.md)
- **Portal Pages:** [`PORTAL_PAGES_FEATURE.md`](PORTAL_PAGES_FEATURE.md)

---

**Start Your Backend Now!** 🚀

Open terminal, run the commands, and login will work!
