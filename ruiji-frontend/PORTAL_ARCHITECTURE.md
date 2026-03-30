# Portal Pages Architecture

## System Overview

```mermaid
graph TB
    A[User Browser] --> B[Frontend React App]
    B --> C[PortalPagesPage Component]
    C --> D[portalApi Module]
    D --> E[Backend API Endpoints]
    
    subgraph Frontend
        C
        D
    end
    
    subgraph Backend
        E
    end
```

## Component Architecture

```mermaid
graph TB
    A[PortalPagesPage] --> B[Table View]
    A --> C[Create/Edit Dialog]
    A --> D[Action Buttons]
    
    B --> E[Page List]
    B --> F[Empty State]
    B --> G[Loading State]
    
    C --> H[Form Fields]
    H --> I[Name Input]
    H --> J[Slug Input]
    H --> K[Template Input]
    H --> L[Content Textarea]
    
    D --> M[Publish Button]
    D --> N[Edit Button]
    D --> O[Delete Button]
```

## Data Flow

### Create Page Flow
```mermaid
graph LR
    A[User clicks New Page] --> B[Dialog Opens]
    B --> C[User fills form]
    C --> D[Clicks Create]
    D --> E[portalApi.createPage]
    E --> F[POST /api/portal/pages]
    F --> G[Backend creates page]
    G --> H[Returns new page object]
    H --> I[Toast notification]
    I --> J[Refresh page list]
    J --> K[Show in table]
```

### List Pages Flow
```mermaid
graph LR
    A[Component mounts] --> B[fetchPages called]
    B --> C[portalApi.listPages]
    C --> D[GET /api/portal/pages]
    D --> E[Backend returns array]
    E --> F[Update state]
    F --> G[Render table rows]
```

### Update Page Flow
```mermaid
graph LR
    A[User clicks Edit] --> B[Dialog opens with data]
    B --> C[User modifies fields]
    C --> D[Clicks Update]
    D --> E[portalApi.updatePage]
    E --> F[PUT /api/portal/pages/:id]
    F --> G[Backend updates page]
    G --> H[Returns updated page]
    H --> I[Toast notification]
    I --> J[Refresh page list]
```

### Publish Toggle Flow
```mermaid
graph LR
    A[User clicks Eye icon] --> B[portalApi.publishPage]
    B --> C[PATCH /api/portal/pages/:id/publish]
    C --> D[Backend toggles published flag]
    D --> E[Returns updated page]
    E --> F[Update badge UI]
    F --> G[Green=Published/Gray=Draft]
```

## API Endpoint Mapping

```mermaid
graph TB
    A[Frontend Methods] --> B[Backend Endpoints]
    
    A1[createPage] --> B1[POST /api/portal/pages]
    A2[listPages] --> B2[GET /api/portal/pages]
    A3[updatePage] --> B3[PUT /api/portal/pages/:id]
    A4[publishPage] --> B4[PATCH /api/portal/pages/:id/publish]
    A5[deletePage] --> B5[DELETE /api/portal/pages/:id]
```

## File Structure

```
ruiji-frontend/
├── src/
│   ├── api/
│   │   └── portalApi.ts          ← API calls to backend
│   ├── pages/
│   │   └── PortalPagesPage.tsx   ← Main UI component
│   ├── types/
│   │   └── index.ts              ← TypeScript interfaces
│   └── layouts/
│       └── AppSidebar.tsx        ← Navigation menu
├── PORTAL_PAGES_FEATURE.md       ← Full documentation
├── PORTAL_FRONTEND_COMPLETE.md   ← Integration guide
├── PORTAL_QUICK_START.md         ← Quick reference
└── PORTAL_ARCHITECTURE.md        ← This file
```

## State Management

```mermaid
graph TB
    A[PortalPagesPage State] --> B[pages: PortalPage[]]
    A --> C[loading: boolean]
    A --> D[dialogOpen: boolean]
    A --> E[editingPage: PortalPage | null]
    A --> F[formData: object]
    
    B --> G[List of all pages]
    C --> H[Show/hide loading spinner]
    D --> I[Control dialog visibility]
    E --> J[Track which page is being edited]
    F --> K[Form input values]
```

## UI Components

```mermaid
graph TB
    A[PortalPagesPage] --> B[Header Section]
    A --> C[Main Card]
    A --> D[Dialog Modal]
    
    B --> E[Title + Subtitle]
    B --> F[New Page Button]
    
    C --> G[Table Component]
    G --> H[Table Header]
    G --> I[Table Body]
    I --> J[Page Rows]
    I --> K[Empty State Row]
    
    D --> L[Form Dialog]
    L --> M[Dialog Header]
    L --> N[Form Fields]
    L --> O[Dialog Footer]
```

## Type Definitions

```typescript
// Portal Page Entity
interface PortalPage {
  id: string;           // Unique identifier
  name: string;         // Display name
  slug: string;         // URL-friendly identifier
  content: string;      // HTML content
  template?: string;    // Optional template
  published: boolean;   // Publication status
  publishedAt?: string; // Publication timestamp
  createdAt: string;    // Creation timestamp
  updatedAt: string;    // Last update timestamp
}

// Create Payload
interface CreatePortalPagePayload {
  name: string;
  slug: string;
  content: string;
  template?: string;
}

// Update Payload
interface UpdatePortalPagePayload {
  name?: string;
  slug?: string;
  content?: string;
  template?: string;
}
```

## Authentication Flow

```mermaid
graph LR
    A[User logged in] --> B[JWT token in store]
    B --> C[axios interceptor]
    C --> D[Adds Authorization header]
    D --> E[Bearer <token>]
    E --> F[Sent with every request]
    F --> G[Backend validates token]
    G --> H[Request processed or 401]
```

## Error Handling

```mermaid
graph TB
    A[API Call] --> B{Success?}
    B -->|Yes| C[Return data]
    B -->|No| D{Error type?}
    D -->|401| E[Logout user]
    D -->|400| F[Show validation error]
    D -->|404| G[Show not found]
    D -->|500| H[Show server error]
    D -->|Network| I[Show connection error]
    
    F --> J[Toast notification]
    G --> J
    H --> J
    I --> J
```

## Responsive Design

- **Desktop**: Full table view with all columns
- **Tablet**: Scrollable table, adjusted spacing
- **Mobile**: Stacked layout, simplified actions

## Performance Considerations

1. **Lazy Loading**: Components loaded on demand
2. **Memoization**: React hooks prevent unnecessary re-renders
3. **Debouncing**: Form inputs could be debounced for optimization
4. **Pagination**: Can be added for large datasets
5. **Caching**: React Query could cache responses

## Security Features

- ✅ JWT Authentication required
- ✅ HTTPS support via configuration
- ✅ XSS protection (content sanitization needed on backend)
- ✅ CSRF protection (via same-site cookies or tokens)
- ✅ Input validation (frontend + backend)

## Future Enhancements

1. **Preview Mode**: Show how page looks before publishing
2. **Template Gallery**: Pre-built templates library
3. **Version History**: Track changes over time
4. **Bulk Actions**: Select multiple pages for batch operations
5. **Export/Import**: Backup and restore pages
6. **Analytics**: Track page views and interactions
7. **A/B Testing**: Test different versions
8. **Multi-language**: Support for different locales

---

**Architecture Version**: 1.0  
**Last Updated**: March 7, 2026
