# 🔧 Login 404 Error - Path Mismatch Fix

## ❌ The Problem

Your login is failing with 404 because of a **path mismatch**:

**Frontend tries to call:**
```
http://localhost:3000/auth/login  ❌ Wrong!
```

**But backend endpoint is actually:**
```
http://localhost:3000/api/auth/login  ✅ Correct!
```

---

## ✅ The Solution

Your backend has this in `main.ts`:
```typescript
app.setGlobalPrefix('api');
```

This means ALL routes start with `/api`.

### Option 1: Update Frontend .env (Recommended)

Change your `.env` file to include `/api`:

**Before:**
```
VITE_API_URL=http://localhost:3000
```

**After:**
```
VITE_API_URL=http://localhost:3000/api
```

Then restart frontend:
```bash
npm run dev
```

### Option 2: Remove Global Prefix from Backend

In `backend/src/main.ts`, remove or comment out:
```typescript
// app.setGlobalPrefix('api');  // Comment this out
```

Then restart backend:
```bash
npm run start:dev
```

---

## 🎯 Recommended: Option 1

Keep the `/api` prefix (it's better for organization) and just update your frontend config.

### Quick Steps:

1. **Edit `.env` in frontend folder:**
   ```
   VITE_API_URL=http://localhost:3000/api
   ```

2. **Restart frontend:**
   ```bash
   npm run dev
   ```

3. **Try login again!**

---

## 🧪 Verify It Works

After making the change:

1. Visit: http://localhost:4000/login
2. Enter credentials:
   - Email: admin@ruiji.com
   - Password: admin123
3. Click "Sign In"
4. Should redirect to dashboard! ✅

---

## 📊 What Changed

### Before:
```
Frontend makes request to:
http://localhost:3000/auth/login  ❌

Backend expects:
http://localhost:3000/api/auth/login  ❌ No match!

Result: 404 Not Found
```

### After:
```
Frontend makes request to:
http://localhost:3000/api/auth/login  ✅

Backend expects:
http://localhost:3000/api/auth/login  ✅ Match!

Result: Success! Returns tokens
```

---

## 💡 Why This Happened

Your backend uses NestJS with a global prefix:
```typescript
app.setGlobalPrefix('api');
```

This adds `/api` to ALL routes:
- `/auth/login` → `/api/auth/login`
- `/auth/sign-up` → `/api/auth/sign-up`
- `/users` → `/api/users`
- etc.

The frontend needs to know about this prefix!

---

## 🆘 Still Not Working?

### Check These:

1. **Is backend running?**
   ```bash
   cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
   npm run start:dev
   ```

2. **Did you seed users?**
   ```bash
   npm run seed
   ```

3. **Correct .env location?**
   Make sure you edited:
   ```
   c:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend\.env
   ```

4. **Restart after .env change?**
   Always restart frontend after changing `.env`:
   ```bash
   npm run dev
   ```

---

## ✅ Complete Setup Checklist

- [ ] Edited frontend `.env` to: `VITE_API_URL=http://localhost:3000/api`
- [ ] Restarted frontend (`npm run dev`)
- [ ] Backend is running (`npm run start:dev`)
- [ ] Users are seeded (`npm run seed`)
- [ ] Using correct credentials: `admin@ruiji.com` / `admin123`
- [ ] Login works without 404! ✅

---

**Change `.env` to include `/api` and restart frontend NOW!** 🚀
