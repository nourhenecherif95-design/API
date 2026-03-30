# 🔧 MAILING PAGE - DEBUGGING GUIDE

**Problem:** Mailing page is not working / showing errors

---

## ✅ QUICK FIX STEPS

### Step 1: Verify Files Exist

Run these commands to check if all files are created:

```powershell
# Check API file
Test-Path src/api/mailingApi.ts

# Check Page component  
Test-Path src/pages/MailingPage.tsx

# Check route in App.tsx
Select-String -Path "src/App.tsx" -Pattern 'path="/mailing"'

# Check sidebar link
Select-String -Path "src/layouts/AppSidebar.tsx" -Pattern "'/mailing'"
```

**Expected Result:** All should return `True` or show matches.

---

### Step 2: Start Development Server

```bash
npm run dev
```

**Expected Output:**
```
VITE v6.x.x  ready in xxx ms

➜  Local:   http://localhost:4001/
➜  Network: use --host to expose
➜  press h + enter to show help
```

---

### Step 3: Navigate to Mailing Page

1. Open browser: **http://localhost:4001/mailing**
2. Click **"Mailing"** in the sidebar

---

### Step 4: Check Browser Console (F12)

Open Developer Tools (F12) and check Console tab for errors.

**Common Errors & Solutions:**

#### Error 1: "Network Error" or "Backend not responding"
**Cause:** Backend server is not running on port 3000  
**Solution:** 
- Start your backend server: `npm start` (or equivalent)
- OR expect this error - frontend will show connection error banner

#### Error 2: "Cannot GET /mailing/templates"
**Cause:** Backend endpoint not implemented yet  
**Solution:** This is expected - you need to implement backend APIs

#### Error 3: "404 Not Found"
**Cause:** Route not configured  
**Solution:** Check if App.tsx has the /mailing route

#### Error 4: Module not found
**Cause:** Import path issue  
**Solution:** Check imports in MailingPage.tsx

---

## 🔍 DETAILED DEBUGGING

### Check 1: Environment Configuration

**.env file should exist:**
```env
VITE_API_URL=http://localhost:3000
```

**Verify it's loaded:**
```javascript
console.log(import.meta.env.VITE_API_URL);
// Should print: http://localhost:3000
```

### Check 2: Axios Configuration

**File:** `src/api/axios.ts`

Should have:
```typescript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 3000, // 3 seconds
  headers: { 'Content-Type': 'application/json' },
});
```

### Check 3: API Client

**File:** `src/api/mailingApi.ts`

Verify imports:
```typescript
import api from './axios';
```

Should export `mailingApi` object with all functions.

### Check 4: Component Imports

**File:** `src/pages/MailingPage.tsx`

First lines should be:
```typescript
import { useState, useEffect } from 'react';
import { mailingApi, EmailTemplate, EmailHistoryItem, EmailStats } from '@/api/mailingApi';
```

### Check 5: Route Configuration

**File:** `src/App.tsx`

Should have:
```typescript
import MailingPage from "@/pages/MailingPage";

// In routes:
<Route path="/mailing" element={<MailingPage />} />
```

### Check 6: Navigation

**File:** `src/layouts/AppSidebar.tsx`

Should have:
```typescript
import { Mail } from 'lucide-react';

const navItems = [
  // ... other items
  { to: '/mailing', label: 'Mailing', icon: Mail },
];
```

---

## 🎯 TESTING WITHOUT BACKEND

The mailing page WILL WORK even without backend! It will show:

1. **Loading state** initially
2. **Error toast notification** after 3 seconds timeout
3. **Connection error banner** (red)
4. **Empty tables** with helpful messages

This is NORMAL behavior when backend is not running.

---

## 📊 EXPECTED BEHAVIOR

### With Backend Running ✅

When your backend is running on port 3000:

1. Page loads
2. Shows statistics cards (if data exists)
3. Shows templates table
4. Shows history table
5. Green connection banner

### Without Backend ❌

When backend is NOT running:

1. Page loads
2. Shows loading spinner briefly
3. Shows error toast: "Failed to fetch mailing data"
4. Shows red banner: "Backend Not Connected"
5. Shows empty tables with "No templates yet" message

**Both scenarios are NORMAL!**

---

## 🐛 COMMON ISSUES

### Issue 1: Blank White Page

**Symptoms:** Page is completely white/blank

**Possible Causes:**
- JavaScript error in component
- Missing imports
- TypeScript compilation error

**Fix:**
1. Check browser console (F12)
2. Check terminal for build errors
3. Restart dev server: `Ctrl+C` then `npm run dev`

### Issue 2: Infinite Loading

**Symptoms:** Spinner keeps spinning forever

**Possible Causes:**
- API call hanging (no timeout)
- Backend not responding
- Network issue

**Fix:**
- Our code has 3-second timeout - should show error after 3s
- If still loading, check axios configuration

### Issue 3: Can't Click Anything

**Symptoms:** Buttons don't respond

**Possible Causes:**
- JavaScript error blocking interactivity
- Event handlers not attached

**Fix:**
1. Check console for errors
2. Reload page (Ctrl+R)
3. Clear cache (Ctrl+Shift+R)

### Issue 4: Styles Broken

**Symptoms:** Page looks unstyled/weird

**Possible Causes:**
- Tailwind CSS not loaded
- Component library issue

**Fix:**
1. Check if index.html includes CSS
2. Verify Tailwind config
3. Restart dev server

---

## 🔬 ADVANCED DEBUGGING

### Add Console Logs

**In MailingPage.tsx**, add logs:

```typescript
console.log('MailingPage rendering...');

useEffect(() => {
  console.log('Component mounted');
}, []);

const fetchMailingData = async () => {
  console.log('Fetching data...');
  try {
    const data = await mailingApi.listTemplates();
    console.log('Data received:', data);
  } catch (error) {
    console.error('Error fetching data:', error);
  }
};
```

### Check Network Tab

1. Open DevTools (F12)
2. Go to Network tab
3. Refresh page
4. Look for requests to `/mailing/*`
5. Check status codes:
   - 200 = Success ✅
   - 404 = Not found ❌
   - 500 = Server error ❌
   - Failed/Canceled = Backend not running ⚠️

### Test API Directly

In browser console:

```javascript
// Test if API is accessible
fetch('http://localhost:3000/mailing/templates')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);
```

---

## ✅ VERIFICATION CHECKLIST

Run through this checklist:

- [ ] Dev server running (`npm run dev`)
- [ ] No console errors (F12)
- [ ] Route /mailing exists in App.tsx
- [ ] Sidebar has Mailing link
- [ ] mailingApi.ts exists in src/api/
- [ ] MailingPage.tsx exists in src/pages/
- [ ] .env file exists with VITE_API_URL
- [ ] Axios configured with timeout
- [ ] Can navigate to /mailing URL
- [ ] Page shows something (even if error)

---

## 🚀 NEXT STEPS

### If Frontend Works (shows page/errors):

✅ Frontend is complete!  
⏳ Now implement backend APIs

### If Frontend Doesn't Work:

1. **Share the exact error message** from browser console
2. **Share screenshot** of what you see
3. **Tell me**:
   - Is dev server running?
   - Can you access http://localhost:4001/mailing ?
   - What do you see on the page?
   - Any errors in console?

---

## 📞 QUICK SUPPORT

**To get help, provide:**

1. Screenshot of the page (or description if blank)
2. Browser console errors (copy/paste from F12)
3. Terminal output from `npm run dev`
4. What happens when you visit /mailing

---

**Current Status:** Frontend code is complete ✅  
**Next:** Start backend server and test integration 🚀
