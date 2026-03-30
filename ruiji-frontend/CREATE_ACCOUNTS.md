# 👤 Account Creation Guide - Create Admin & Manager Users

## ❌ Your Current Issue

When trying to login, you see:
```
Invalid credentials / User not found
```

This means **no users exist in the database yet**!

---

## ✅ Solution: Create Your First User (ADMIN)

Your backend has a special feature: **The first user to sign up automatically becomes ADMIN!**

---

## 🚀 Step-by-Step: Create Admin Account

### Method 1: Using Frontend UI (Recommended)

#### Step 1: Go to Sign Up Page

In your browser at http://localhost:4000:
1. Look for **"Sign Up"** or **"Create Account"** link
2. Or go directly to: http://localhost:4000/signup (if route exists)

#### Step 2: Fill Registration Form

```
Name: Admin
Email: admin@ruiji.com
Password: admin123
Role: ADMIN (auto-assigned for first user)
```

#### Step 3: Submit

Click "Sign Up" or "Create Account"

#### Step 4: Login

After successful registration:
1. Go to login page
2. Use credentials:
   - Email: `admin@ruiji.com`
   - Password: `admin123`
3. Click "Sign In"
4. You should be logged in as ADMIN! ✅

---

### Method 2: Using Swagger API (Direct)

#### Step 1: Open Swagger Docs

Visit: http://localhost:3000/api/docs

#### Step 2: Find Sign Up Endpoint

Look for: `POST /api/auth/sign-up`

#### Step 3: Try It Out

Click "Try it out" button

#### Step 4: Fill Request Body

```json
{
  "name": "Admin User",
  "email": "admin@ruiji.com",
  "password": "admin123",
  "role": "ADMIN"
}
```

#### Step 5: Execute

Click "Execute" button

#### Step 6: Check Response

Should return:
```json
{
  "id": "...",
  "name": "Admin User",
  "email": "admin@ruiji.com",
  "role": "ADMIN",
  ...
}
```

#### Step 7: Login

Go back to frontend and login with:
- Email: `admin@ruiji.com`
- Password: `admin123`

---

### Method 3: Using cURL (Command Line)

If backend is running:

```bash
curl -X POST http://localhost:3000/api/auth/sign-up \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Admin User\",\"email\":\"admin@ruiji.com\",\"password\":\"admin123\"}"
```

---

## 🎯 Creating Multiple Test Accounts

After creating the ADMIN account, you can create more users:

### Account 1: ADMIN
```
Email: admin@ruiji.com
Password: admin123
Role: ADMIN (auto-assigned for first user)
```

### Account 2: MANAGER
```
Email: manager@ruiji.com
Password: manager123
Role: MANAGER
```

### Account 3: Another User
```
Email: user@ruiji.com
Password: user123
Role: MANAGER
```

---

## 📋 Complete Testing Workflow

### 1. Start Backend
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

### 2. Create Admin Account via Swagger

Visit: http://localhost:3000/api/docs

1. Find `POST /api/auth/sign-up`
2. Click "Try it out"
3. Send:
   ```json
   {
     "name": "Admin",
     "email": "admin@ruiji.com",
     "password": "admin123"
   }
   ```
4. Click "Execute"
5. Should get success response!

### 3. Login with Admin Credentials

Go to: http://localhost:4000/login

1. Email: `admin@ruiji.com`
2. Password: `admin123`
3. Click "Sign In"
4. Redirects to dashboard! ✅

### 4. Create More Users (Optional)

Once logged in as ADMIN:
1. Navigate to "Users" page
2. Click "Create User"
3. Fill form for MANAGER role
4. Create additional test accounts

---

## 🔍 Troubleshooting

### Problem: No Sign Up Page in Frontend

**Solution:** Use Swagger instead!

1. Visit: http://localhost:3000/api/docs
2. Use `POST /api/auth/sign-up` endpoint
3. Then login from frontend

---

### Problem: Getting Error "Email already registered"

**Solution:** User already exists!

Try logging in instead:
- Email: `admin@ruiji.com`
- Password: `admin123`

Or use different email:
- `admin2@ruiji.com`
- `test@ruiji.com`

---

### Problem: Database Not Connected

**Check MongoDB:**

1. Is MongoDB running?
   ```bash
   # Check if MongoDB service is running
   net start | findstr MongoDB
   ```

2. Check connection string in backend `.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/ruiji
   ```

3. Start MongoDB if not running:
   ```bash
   net start MongoDB
   ```

---

## 🧪 Quick Test Commands

### Test Backend Connection:
```bash
curl http://localhost:3000
```

Should return: `{"message":"Hello World!"}`

### Create User via cURL:
```bash
curl -X POST http://localhost:3000/api/auth/sign-up ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Admin\",\"email\":\"admin@ruiji.com\",\"password\":\"admin123\"}"
```

### Login via cURL:
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@ruiji.com\",\"password\":\"admin123\"}"
```

Should return tokens!

---

## 💡 Default Test Credentials

Use these for testing:

### Admin Account:
```
Email: admin@ruiji.com
Password: admin123
Role: ADMIN
```

### Manager Account:
```
Email: manager@ruiji.com
Password: manager123
Role: MANAGER
```

### Regular User:
```
Email: user@example.com
Password: user123
Role: MANAGER
```

---

## 📖 How Auto-ADMIN Works

From your backend code (`auth.service.ts`):

```typescript
async signUp(body: SignUpDto) {
  // Check if this is the first user (no users exist yet)
  const existingUsers = await this.userModel.find().exec();
  
  if (existingUsers.length === 0) {
    // First user automatically becomes ADMIN
    body.role = 'ADMIN';
  }
  
  // ... rest of registration logic
}
```

So the **first user** to register automatically gets ADMIN role!

---

## ✅ Success Checklist

- [ ] Backend running on port 3000
- [ ] Can access http://localhost:3000/api/docs
- [ ] Created admin user via Swagger
- [ ] Got success response
- [ ] Tried login with admin@ruiji.com / admin123
- [ ] Successfully logged in!
- [ ] Can see dashboard
- [ ] Can navigate to Portal Pages

---

## 🎉 After Creating Account

Once you have an admin account:

1. **Login**: Use credentials to sign in
2. **Dashboard**: See overview
3. **Users Page**: Create more users
4. **Portal Pages**: Test your new feature!
5. **Network**: Monitor network status
6. **Mailing**: Send emails

---

## 🆘 Emergency: Reset Database

If you need to start fresh:

### Warning: This deletes all data!

1. Stop backend
2. Delete database files (if using local MongoDB)
3. Restart MongoDB
4. Restart backend
5. Create new admin user again

---

**Create Your Admin Account Now!** 🚀

Use Swagger at http://localhost:3000/api/docs to create your first ADMIN account!
