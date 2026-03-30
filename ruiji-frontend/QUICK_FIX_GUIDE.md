# 🔧 Quick Fix Guide - Frontend & Backend Errors

## ❌ Errors You're Seeing

### Frontend Error:
```
npm ERR! A complete log of this run can be found in...
```

### Backend Error:
```
npm ERR! Missing script: "dev"
```

---

## ✅ Solutions

### Fix #1: Backend - Wrong Command

Your backend is a **NestJS** application. The correct command is:

```bash
npm run start:dev
```

**NOT** `npm run dev`

#### Correct Backend Commands:

```bash
# Development mode (with auto-reload)
npm run start:dev

# Production build
npm run build
npm run start

# Debug mode
npm run start:debug
```

---

### Fix #2: Frontend - Clean Install

If frontend is giving errors, try:

```bash
# Delete node_modules and package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
npm install

# Start dev server
npm run dev
```

---

## 🚀 Complete Startup Guide

### Step 1: Start Backend (NestJS)

Open **Terminal 1**:

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

You should see:
```
[Nest] XXXXX  - DD/MM/YYYY, HH:MM:SS AM     LOG     Nest application successfully started
```

Backend will run on: **http://localhost:3000**

---

### Step 2: Start Frontend (Vite + React)

Open **Terminal 2**:

```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

You should see:
```
  VITE v5.4.19  ready in XXX ms

  ➜  Local:   http://localhost:4000/
  ➜  Network: use --host to expose
```

Frontend will run on: **http://localhost:4000**

---

## 📋 Available Scripts

### Frontend (`ruiji-frontend`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run test` | Run tests |
| `npm run lint` | Lint code |

### Backend (`ruiji-backend`)

| Command | Description |
|---------|-------------|
| `npm run start:dev` | Start dev server with watch mode |
| `npm run start` | Start production server |
| `npm run build` | Build for production |
| `npm run start:prod` | Start production build |
| `npm run start:debug` | Start with debug mode |
| `npm run test` | Run tests |
| `npm run lint` | Lint code |

---

## 🔍 Troubleshooting

### Backend Won't Start

**Error: Port 3000 already in use**

Solution 1 - Kill the process:
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill it (replace PID with actual number)
taskkill /PID <PID> /F
```

Solution 2 - Use different port:
Create `.env` in backend folder:
```
PORT=3001
```

Then update frontend `.env`:
```
VITE_API_URL=http://localhost:3001
```

---

### Frontend Won't Start

**Error: Port 4000 already in use**

Solution - Use different port:
```bash
npm run dev -- --port 4001
```

Or edit `vite.config.ts`:
```typescript
server: {
  host: "::",
  port: 4001, // Change this
}
```

---

### Dependency Issues

**Frontend:**
```bash
cd ruiji-frontend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm cache clean --force
npm install
```

**Backend:**
```bash
cd ruiji-backend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm cache clean --force
npm install
```

---

## 🎯 Quick Start Commands

Copy and paste these in two separate terminals:

### Terminal 1 (Backend):
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

### Terminal 2 (Frontend):
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

---

## ✅ Success Checklist

After starting both servers, verify:

- [ ] Backend running on http://localhost:3000
- [ ] Frontend running on http://localhost:4000
- [ ] No error messages in terminals
- [ ] Can access login page in browser
- [ ] Can login to application
- [ ] Can navigate to Portal Pages

---

## 🎭 Testing Portal Pages

Once everything is running:

### With Mock Data (No Backend Needed):
```bash
# In frontend folder
# Make sure .env has:
VITE_USE_MOCK_DATA=true

npm run dev
```

Navigate to: http://localhost:4000/portal

### With Real Backend:
```bash
# In frontend folder
# Make sure .env has:
VITE_USE_MOCK_DATA=false

npm run dev
```

And make sure backend is running:
```bash
# In backend folder
npm run start:dev
```

---

## 📝 Summary

**Wrong Command:**
```bash
npm run dev  # ❌ Doesn't exist in backend
```

**Correct Command:**
```bash
npm run start:dev  # ✅ Works in backend
```

**Frontend Command:**
```bash
npm run dev  # ✅ Works in frontend
```

---

**Ready to Start!** 🚀

Now you know the correct commands for both projects!
