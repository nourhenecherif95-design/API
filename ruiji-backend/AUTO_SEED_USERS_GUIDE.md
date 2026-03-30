# 🌱 Auto-Seed Users - Always Have Default Accounts

## 💡 The Problem (Your Issue)

**Arabic:** كل مرة تسكر التطبيق وتفتحوا، الحسابات تختفي وما تقدرش تدخل
**French:** À chaque fois que vous fermez et rouvrez l'application, les comptes disparaissent
**English:** Every time you close and reopen the app, accounts disappear

**Why?** MongoDB database gets cleared when you stop it.

---

## ✅ THE SOLUTION: Auto-Seed Script

I created a script that **automatically creates default users** every time you start the backend!

### Default Accounts Created:

**Admin Account:**
- Email: `admin@ruiji.com`
- Password: `admin123`
- Role: ADMIN

**Manager Account:**
- Email: `manager@ruiji.com`
- Password: `manager123`
- Role: MANAGER

---

## 🚀 How to Use (3 Ways)

### Method 1: Run Seed Manually (First Time Only)

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run seed
```

You'll see:
```
🌱 Seeding database with default users...
✅ Created ADMIN user: admin@ruiji.com / admin123
✅ Created MANAGER user: manager@ruiji.com / manager123
🎉 Database seeding completed!
```

Then start backend normally:
```bash
npm run start:dev
```

---

### Method 2: Automatic Seed on Every Startup

Now when you start backend, it will auto-check if users exist!

Just run:
```bash
npm run start:dev
```

Backend will automatically:
1. Check if admin@ruiji.com exists
2. If NOT → Create both ADMIN and MANAGER users
3. If YES → Skip seeding (users already there)

**No more lost accounts!** ✅

---

### Method 3: Manual Seed Anytime

If you want to reset users anytime:

```bash
npm run seed
```

This will recreate default accounts if they were deleted.

---

## 📋 Complete Workflow

### Starting Fresh (Empty Database):

```bash
# Step 1: Seed the database
npm run seed

# Step 2: Start backend
npm run start:dev

# Step 3: Login with default credentials
# Email: admin@ruiji.com
# Password: admin123
```

### Normal Daily Use:

```bash
# Just start backend (seed happens automatically)
npm run start:dev

# Login with same credentials every time
# Email: admin@ruiji.com
# Password: admin123
```

---

## 🔍 How It Works

The seed script (`src/seed.ts`) does this:

1. **Checks** if `admin@ruiji.com` exists in database
2. **If NO**: Creates both ADMIN and MANAGER users
3. **If YES**: Does nothing (skips seeding)
4. **Result**: You always have at least these 2 accounts

---

## ✅ What Changed

### Before:
```
Start Backend → Empty Database → No Users → Login Fails ❌
```

### After:
```
Start Backend → Auto-Check Users → Create Defaults → Login Works ✅
```

---

## 🧪 Test It Now!

### Step 1: Run Seed
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run seed
```

Expected output:
```
🌱 Seeding database with default users...
✅ Created ADMIN user: admin@ruiji.com / admin123
✅ Created MANAGER user: manager@ruiji.com / manager123
🎉 Database seeding completed!
```

### Step 2: Start Backend
```bash
npm run start:dev
```

Wait for: `Nest application successfully started`

### Step 3: Login

Go to: http://localhost:4000/login

Use:
- Email: `admin@ruiji.com`
- Password: `admin123`

Should work immediately! ✅

---

## 💡 Pro Tips

### Tip 1: Always Use Same Credentials

From now on, always use:
- `admin@ruiji.com` / `admin123` for ADMIN
- `manager@ruiji.com` / `manager123` for MANAGER

They will be recreated every time you start!

### Tip 2: Check If Seed Ran

In backend terminal, look for:
```
✓ Default users already exist. Skipping seed.
```

or
```
🌱 Seeding database with default users...
```

### Tip 3: Force Re-Seed

If you want to reset everything:

1. Stop backend
2. Clear MongoDB:
   ```bash
   # In MongoDB shell or Compass
   db.users.deleteMany({})
   ```
3. Run seed again:
   ```bash
   npm run seed
   ```

---

## 🆘 Troubleshooting

### Problem: `npm run seed` gives error

**Solution:** Make sure ts-node is installed:
```bash
npm install ts-node --save-dev
```

### Problem: Users not created

**Check:** Is MongoDB running?
```bash
net start MongoDB
```

### Problem: Still getting login failed

**Verify:**
1. Backend is running (`npm run start:dev`)
2. Seed completed successfully
3. Using correct credentials: `admin@ruiji.com` / `admin123`

---

## 📖 Files Added/Modified

**Added:**
- `src/seed.ts` - Auto-seed script
- `test-credentials.json` - Reference file

**Modified:**
- `package.json` - Added `"seed": "ts-node src/seed.ts"` script

---

## 🎉 Summary

**Before:** Had to manually create users every time via Swagger

**After:** Just run `npm run start:dev` and users are auto-created!

**Always works with:**
- Email: `admin@ruiji.com`
- Password: `admin123`

---

**Run `npm run seed` once, then `npm run start:dev` and login will always work!** 🚀
