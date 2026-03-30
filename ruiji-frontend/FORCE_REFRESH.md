# 🔧 FORCE REFRESH - CLEAR BROWSER CACHE

## ⚠️ PROBLEM: Browser Cache

Your browser is loading the OLD version of the code (before the `.env` change).

**Solution:** Force the browser to reload everything!

---

## 🚀 Quick Fix - Hard Refresh

### Method 1: Keyboard Shortcut (Fastest)

**Windows/Linux:**
```
Press: Ctrl + Shift + R
```

**Mac:**
```
Press: Cmd + Shift + R
```

This clears cache and reloads everything!

---

### Method 2: Developer Tools

1. **Open DevTools:** Press `F12`
2. **Right-click** on the refresh button
3. **Select:** "Empty Cache and Hard Reload"

![Hard Refresh](https://i.imgur.com/example.png)

---

### Method 3: Clear Cache Manually

**Chrome/Edge:**
```
1. Press Ctrl+Shift+Delete
2. Check "Cached images and files"
3. Click "Clear data"
4. Refresh page (F5)
```

**Firefox:**
```
1. Press Ctrl+Shift+Delete
2. Check "Cache"
3. Click "Clear Now"
4. Refresh page (F5)
```

---

## 🧪 Test After Clearing Cache

### Step 1: Hard Refresh
```
Ctrl + Shift + R
```

### Step 2: Login
```
Email: admin@company.com
Password: password123
```

### Step 3: Open Mailing Page
```
Sidebar → Mailing
```

### Step 4: Check Network Tab (F12 → Network)

You should see requests like:
```
✅ http://localhost:3000/api/mailing/stats
✅ http://localhost:3000/api/mailing/templates
✅ http://localhost:3000/api/mailing/history
```

NOT like this:
```
❌ http://localhost:3000/mailing/stats (missing /api)
```

---

## 🔍 Verify It's Working

### In Console (F12):

Type this command:
```javascript
// Check what URL axios is using
import api from './src/api/axios';
console.log('API Base URL:', api.defaults.baseURL);
```

**Should show:**
```
API Base URL: http://localhost:3000/api ✅
```

**If shows:**
```
API Base URL: http://localhost:3000 ❌ (old config)
```

Then you NEED to hard refresh!

---

## 🎯 Alternative: Use Incognito/Private Mode

Sometimes easier than clearing cache:

**Chrome/Edge:**
```
Ctrl + Shift + N
```

**Firefox:**
```
Ctrl + Shift + P
```

Then open: http://localhost:4000

This uses fresh cache every time!

---

## ✅ Checklist

After hard refresh, verify:

- [ ] Browser cache cleared (Ctrl+Shift+R done)
- [ ] Page reloaded completely
- [ ] Login with admin@company.com / password123
- [ ] Navigate to Mailing page
- [ ] Open F12 → Network tab
- [ ] Check URLs include `/api`:
  - ✅ `/api/mailing/templates`
  - ✅ `/api/mailing/stats`
  - ✅ `/api/mailing/history`
- [ ] Status codes are 200 OK (not 404)

---

## 🐛 Still Getting 404?

If after hard refresh you STILL get 404:

### Check 1: Backend Running?
```powershell
curl http://localhost:3000/api/mailing/stats
```

If no response → Backend not running!

### Check 2: Correct Port?
Make sure frontend is on port 4000 (or note the port it shows):
```
➜  Local:   http://localhost:4000/
```

### Check 3: Token Valid?
In Console (F12):
```javascript
console.log(localStorage.getItem('tokens'));
```

Should show JWT token object, not null.

---

## 🎯 NEXT STEPS RIGHT NOW

1. **Press Ctrl+Shift+R** in your browser
2. **Wait for page to reload**
3. **Login again** with admin@company.com / password123
4. **Go to Mailing** page
5. **Check F12 Console** for errors
6. **Tell me** what errors you see!

---

**The fix is already in place - just clear your browser cache!** 🚀
