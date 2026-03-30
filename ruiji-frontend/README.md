# Ruiji Frontend - Network Management Dashboard

A modern, responsive network management dashboard built with React 19, Vite, and TypeScript.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Backend server running on port 3000 (or update `.env`)

### Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

The app will be available at `http://localhost:4000`

## 📁 Project Structure

```
src/
├── api/           # API clients and Axios configuration
├── auth/          # Authentication guards
├── components/    # Reusable UI components
├── hooks/         # Custom React hooks
├── layouts/       # Page layouts and sidebar
├── pages/         # Page components
├── store/         # State management (Zustand)
└── types/         # TypeScript type definitions
```

## 🔌 Backend Connection

### Development Mode
The frontend automatically proxies API requests to your backend:

```
Frontend (port 4000) → Proxy → Backend (port 3000)
```

### Configure Backend URL

Edit `.env` file:
```env
VITE_API_URL=http://localhost:3000
```

For production:
```env
VITE_API_URL=https://api.yourapp.com
```

### Available Features

✅ **Dashboard** - Overview and statistics  
✅ **User Management** - CRUD operations for users  
✅ **Network Monitoring** - Real-time network status  
✅ **Mailing System** - Email templates and campaigns  
✅ **Profile Management** - User profile settings  
✅ **Settings** - Application configuration  

## 🛠️ Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Lint code
npm run lint
```

## 📦 Tech Stack

- **React 19.2** - UI library
- **Vite 8.0-beta** - Build tool
- **TypeScript** - Type safety
- **React Router** - Navigation
- **Zustand** - State management
- **TanStack Query** - Data fetching
- **shadcn/ui** - UI components
- **Tailwind CSS** - Styling

## 🔐 Authentication

The app uses JWT-based authentication:
- Access tokens (short-lived)
- Refresh tokens (long-lived)
- Automatic token refresh on 401 errors

## 📱 Responsive Design

Works seamlessly on:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (< 768px)

## 📚 Documentation

- [Quick Start Guide](QUICK_START.md) - Connect to backend
- [Backend Connection Guide](BACKEND_CONNECTION_GUIDE.md) - API reference
- [Mailing Implementation](MAILING_IMPLEMENTATION.md) - Mailing features

## 🌍 Environment Variables

| Variable | Description | Default |
|----------|-------------|--------|
| `VITE_API_URL` | Backend API URL | `http://localhost:3000` |

## 🔧 Configuration

### Proxy Setup (vite.config.ts)
```typescript
proxy: {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true,
  },
}
```

### API Client (src/api/axios.ts)
- Automatic JWT token attachment
- Request/response interceptors
- Error handling and retry logic

## 📝 License

MIT License

---

**Created:** March 3, 2026  
**Status:** ✅ Production Ready