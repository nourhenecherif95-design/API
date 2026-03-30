# Architecture & Connection Flow

## System Overview

```mermaid
graph TB
    User[User Browser] --> Frontend[Frontend App<br/>localhost:4000]
    Frontend --> Proxy[Vite Dev Server<br/>Proxy]
    Proxy --> Backend[Backend API<br/>localhost:3000]
    Backend --> Database[(Database)]
    Backend --> EmailService[Email Service<br/>SMTP/API]
```

## Request Flow

### 1. Development Mode (with Proxy)

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend (4000)
    participant P as Vite Proxy
    participant B as Backend (3000)
    participant D as Database

    U->>F: Click "Send Email"
    F->>P: POST /api/mailing/send
    P->>B: POST http://localhost:3000/api/mailing/send
    B->>D: Save email
    D-->>B: Success
    B-->>P: 200 OK
    P-->>F: 200 OK
    F-->>U: Show success message
```

### 2. Production Mode (Direct API)

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend API
    participant D as Database

    U->>F: Click "Send Email"
    F->>B: POST https://api.yourapp.com/api/mailing/send
    B->>D: Save email
    D-->>B: Success
    B-->>F: 200 OK
    F-->>U: Show success message
```

## Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend

    U->>F: Login (email/password)
    F->>B: POST /api/auth/login
    B-->>F: { user, accessToken, refreshToken }
    F->>F: Store tokens
    F-->>U: Redirect to dashboard

    Note over F: User makes requests...
    
    F->>B: GET /api/mailing/templates
    Note over F: Attach Authorization header
    Note over B: Token expired
    B-->>F: 401 Unauthorized
    F->>F: Auto-refresh token
    F->>B: POST /api/auth/refresh
    B-->>F: New tokens
    F->>F: Retry original request
    F->>B: GET /api/mailing/templates (retry)
    B-->>F: 200 OK + data
```

## Data Flow Diagram

```mermaid
graph LR
    A[User Action] --> B[React Component]
    B --> C[API Call]
    C --> D[Axios Interceptor]
    D --> E[Add JWT Token]
    E --> F[Vite Proxy]
    F --> G[Backend Route]
    G --> H[Controller]
    H --> I[Service Layer]
    I --> J[Database]
    J --> I
    I --> H
    H --> K[Response]
    K --> L[Axios Response]
    L --> M[Update UI State]
    M --> N[Display Data]
```

## Component Architecture

```mermaid
graph TD
    A[MailingPage] --> B[Statistics Cards]
    A --> C[Tabs Component]
    C --> D[Templates Tab]
    C --> E[History Tab]
    D --> F[Template Table]
    D --> G[Create Dialog]
    D --> H[Edit Dialog]
    D --> I[Send Dialog]
    E --> J[History Table]
    B --> K[API: getStats]
    F --> L[API: listTemplates]
    G --> M[API: createTemplate]
    H --> N[API: updateTemplate]
    I --> O[API: sendEmail]
    J --> P[API: getHistory]
```

## State Management

```mermaid
graph LR
    A[Zustand Store] --> B[authStore]
    A --> C[themeStore]
    B --> D[user]
    B --> E[tokens]
    B --> F[isAuthenticated]
    C --> G[theme dark/light]
    
    H[Components] --> A
    A --> H
```

## File Organization

```
ruiji-frontend/
├── .env                  # Environment variables (created from .env.example)
├── vite.config.ts        # Vite configuration with proxy
├── src/
│   ├── api/
│   │   ├── axios.ts      # Axios instance with interceptors
│   │   ├── mailingApi.ts # Mailing API endpoints
│   │   ├── authApi.ts    # Auth API endpoints
│   │   └── networkApi.ts # Network API endpoints
│   ├── pages/
│   │   ├── MailingPage.tsx    # Mailing UI
│   │   ├── DashboardPage.tsx  # Dashboard
│   │   └── ...
│   ├── layouts/
│   │   ├── AppSidebar.tsx     # Sidebar navigation
│   │   └── DashboardLayout.tsx
│   └── store/
│       ├── authStore.ts       # Auth state
│       └── themeStore.ts      # Theme state
```

## API Endpoint Mapping

| Frontend Route | Backend Endpoint | Method | Description |
|----------------|------------------|--------|-------------|
| `/api/mailing/templates` | `/api/mailing/templates` | GET | List templates |
| `/api/mailing/templates` | `/api/mailing/templates` | POST | Create template |
| `/api/mailing/templates/:id` | `/api/mailing/templates/:id` | PUT | Update template |
| `/api/mailing/templates/:id` | `/api/mailing/templates/:id` | DELETE | Delete template |
| `/api/mailing/send` | `/api/mailing/send` | POST | Send email |
| `/api/mailing/send/bulk` | `/api/mailing/send/bulk` | POST | Bulk send |
| `/api/mailing/history` | `/api/mailing/history` | GET | Get history |
| `/api/mailing/stats` | `/api/mailing/stats` | GET | Get statistics |

## Security Layers

```mermaid
graph TD
    A[User Request] --> B[Frontend Validation]
    B --> C[JWT Token in Header]
    C --> D[Vite Proxy]
    D --> E[Backend CORS Check]
    E --> F[JWT Validation]
    F --> G[Route Protection]
    G --> H[Business Logic]
    H --> I[Database Query]
    I --> J[Return Response]
```

## Error Handling Chain

```mermaid
sequenceDiagram
    participant C as Component
    participant A as Axios
    participant I as Interceptor
    participant B as Backend

    C->>A: API Request
    A->>I: Request Interceptor
    I->>I: Add JWT Token
    I->>B: Forward Request
    
    alt Success
        B-->>I: 200 OK
        I-->>A: Response
        A-->>C: Data
    else Error 401
        B-->>I: 401 Unauthorized
        I->>I: Auto Refresh Token
        I->>B: Retry Request
        B-->>I: 200 OK
        I-->>A: Response
        A-->>C: Data
    else Error Other
        B-->>I: 4xx/5xx Error
        I-->>A: Error
        A-->>C: Throw Error
        C->>C: Show Toast
    end
```

## Proxy Configuration Details

### Current Setup (vite.config.ts)

```typescript
proxy: {
  '/api': {
    target: 'http://localhost:3000',  // Backend URL
    changeOrigin: true,                // Change origin for CORS
  },
}
```

### What This Does:
1. **Intercepts** all requests starting with `/api`
2. **Forwards** them to `http://localhost:3000/api`
3. **Changes** the origin header to match target (CORS bypass)
4. **Returns** response back to frontend

### Example Transformation:
```
Browser Request:    http://localhost:4000/api/mailing/templates
↓
Proxy Forwards To:  http://localhost:3000/api/mailing/templates
↓
Backend Sees:       Request from localhost:3000 (not 4000)
```

## Token Storage Strategy

```mermaid
graph TD
    A[Login Success] --> B[Receive Tokens]
    B --> C{Storage Choice}
    C -->|Access Token| D[Memory Zustand Store]
    C -->|Refresh Token| E[localStorage]
    D --> F[Auto-attached to requests]
    E --> G[Used for refresh]
    
    H[Logout] --> I[Clear Store]
    H --> J[Clear localStorage]
```

## Performance Optimization

### Implemented:
✅ Code splitting by route  
✅ Lazy loading components  
✅ Debounced API calls  
✅ Response caching (TanStack Query)  
✅ Minimal bundle size  

### Future Improvements:
⬜ Service worker for offline support  
⬜ Image optimization  
⬜ CDN for static assets  
⬜ HTTP/2 push  

---

**Last Updated:** March 3, 2026  
**Status:** ✅ Fully configured and documented
