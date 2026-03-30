# 🔐 Portal Pages 401 Unauthorized - Quick Fix

## ✅ Good News!

The **401 error** means:
- ✅ Frontend code is working
- ✅ API path is correct (`/api/portal/pages?page=1&limit=100`)
- ✅ Backend is running and responding
- ✅ Endpoint requires authentication (which is correct!)

**Problem:** Authentication token is missing or expired

---

## 🚀 Quick Fixes

### Option 1: Re-login (Fastest)

1. **Logout** from the application
   - Click "Logout" in sidebar
   
2. **Login again** with your credentials
   - Email: `admin@ruiji.com`
   - Password: `admin123`
   
3. **Go back to Portal Pages**
   - Token should be refreshed
   - Should work now! ✅

---

### Option 2: Check Token in Storage

1. Open DevTools (F12)
2. Go to **Application** tab
3. Expand **Local Storage**
4. Click on `http://localhost:4000`
5. Look for keys like:
   - `auth-tokens`
   - `tokens`
   - `accessToken`

**If empty or expired:**
→ Logout and login again

**If tokens exist:**
→ Token might be malformed or backend can't validate it

---

### Option 3: Check Request Headers

1. Open DevTools (F12)
2. Go to **Network** tab
3. Refresh Portal Pages
4. Click on `/portal/pages?page=1&limit=100` request
5. Go to **Headers** tab
6. Scroll to **Request Headers**
7. Look for:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

**If missing:**
→ Auth interceptor not working
→ Need to check axios configuration

**If present:**
→ Token might be expired or invalid
→ Backend JWT secret might not match

---

## 🔧 Advanced Fixes

### Fix 1: Verify Auth Interceptor

Check if axios interceptor is attaching tokens:

In `src/api/axios.ts`:
```typescript
// This should be present:
api.interceptors.request.use((config) => {
  const { tokens } = useAuthStore.getState();
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});
```

**If this is missing**, tokens won't be sent!

---

### Fix 2: Check Auth Store

Verify Zustand auth store has tokens:

In browser console:
```javascript
import { useAuthStore } from '@/store/authStore';
const state = useAuthStore.getState();
console.log('Auth state:', state);
console.log('Tokens:', state.tokens);
```

Should show:
```javascript
{
  tokens: {
    accessToken: "eyJhbGc...",
    refreshToken: "..."
  },
  user: {...}
}
```

**If tokens are null:**
→ You're not logged in properly
→ Login again

---

### Fix 3: Test with Fresh Login

Sometimes tokens get corrupted. To force fresh login:

1. **Clear storage:**
   - DevTools → Application → Clear storage
   - Or manually delete localStorage

2. **Hard refresh:**
   - Press `Ctrl+Shift+R` (Windows)
   - Or `Cmd+Shift+R` (Mac)

3. **Login again:**
   - Use admin credentials
   - Make sure login succeeds

4. **Try Portal Pages again**

---

## 💡 Pro Tips

### Tip 1: Check Token Expiration

In console, decode your token:
```javascript
const token = localStorage.getItem('auth-tokens'); // or wherever stored
if (token) {
  const parsed = JSON.parse(token);
  const payload = JSON.parse(atob(parsed.accessToken.split('.')[1]));
  console.log('Token expires at:', new Date(payload.exp * 1000));
  console.log('Is expired?', Date.now() >= payload.exp * 1000);
}
```

If expired → Refresh token or login again

---

### Tip 2: Check Backend JWT Secret

Make sure backend `.env` has:
```
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret
```

If these don't match frontend, tokens won't validate!

---

### Tip 3: Enable Debug Logging

Add to backend to see what's happening:

In backend terminal, look for logs when you access Portal Pages:
```
[Nest] XXXXX  - ... LOG     Token validated successfully
// OR
[Nest] XXXXX  - ... ERROR   Invalid token: ...
```

---

## ✅ Expected Flow

```
1. Login successful
   ↓
2. Tokens stored in localStorage/Zustand
   ↓
3. Navigate to Portal Pages
   ↓
4. Axios interceptor attaches token to request
   ↓
5. GET /api/portal/pages with Authorization header
   ↓
6. Backend validates JWT token
   ↓
7. Returns 200 OK + pages array
   ↓
8. Table displays ✅
```

---

## 🆘 Still Getting 401?

### Scenario A: Works Sometimes, Then Fails

**Cause:** Token expiration

**Solution:** Implement auto-refresh or longer expiry

In `.env`:
```
JWT_EXPIRES_IN=7d  # Instead of 1h
```

---

### Scenario B: Always 401 Even After Login

**Possible causes:**

1. **Backend JWT secret changed**
   - Check backend `.env`
   - Restart backend after changes

2. **Clock skew between frontend/backend**
   - System time might be off
   - Check server time

3. **Auth guard misconfigured**
   - Check `JwtGuard` in backend
   - Maybe too strict

---

### Scenario C: Works in Swagger But Not Frontend

**Cause:** Frontend not sending token

**Check:**
1. Is auth store populated?
2. Is interceptor attached?
3. Are headers being set?

In Network tab, verify `Authorization` header exists!

---

## 📊 Quick Checklist

Before debugging further:

- [ ] Logged in as ADMIN
- [ ] Tokens visible in localStorage
- [ ] Authorization header present in requests
- [ ] Backend JWT secrets configured
- [ ] System time is correct
- [ ] Tried logout/login again
- [ ] Cleared cache and hard refreshed

---

## 🎯 Next Steps

1. **Try simple logout/login first** ← Start here!
2. **Check Network tab** for Authorization header
3. **Verify auth store** has tokens
4. **Check backend logs** for validation errors
5. **Test with Swagger** to isolate issue

---

**Most likely: Just logout and login again will fix it!** 🚀

Try that first before deep debugging!
