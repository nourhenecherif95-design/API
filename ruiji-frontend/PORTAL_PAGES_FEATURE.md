# Portal Pages (Captive Portal) Implementation

## Overview
This implementation adds complete management functionality for Captive Portal pages, allowing administrators to create, edit, publish, and manage custom portal pages.

## API Endpoints

| Method | Endpoint                    | Description          |
|--------|----------------------------|----------------------|
| POST   | `/api/portal/pages`        | Créer page portail   |
| GET    | `/api/portal/pages`        | Lister pages         |
| PUT    | `/api/portal/pages/:id`    | Modifier page        |
| PATCH  | `/api/portal/pages/:id/publish` | Publier page    |

## Files Created/Modified

### 1. **Types** (`src/types/index.ts`)
Added TypeScript interfaces:
- `PortalPage`: Main page entity
- `CreatePortalPagePayload`: Payload for creating pages
- `UpdatePortalPagePayload`: Payload for updating pages

### 2. **API Module** (`src/api/portalApi.ts`)
Created new API module with methods:
- `createPage()`: Create a new portal page
- `listPages()`: List all portal pages
- `updatePage()`: Update an existing page
- `publishPage()`: Publish/unpublish a page
- `deletePage()`: Delete a portal page

### 3. **Page Component** (`src/pages/PortalPagesPage.tsx`)
Created a comprehensive management interface with:
- ✅ List all portal pages in a table view
- ✅ Create new pages via dialog
- ✅ Edit existing pages
- ✅ Publish/unpublish toggle
- ✅ Delete pages
- ✅ Status badges (Published/Draft)
- ✅ Template selection
- ✅ HTML content editor

### 4. **Routing** (`src/App.tsx`)
Added route: `/portal` → `PortalPagesPage`

### 5. **Navigation** (`src/layouts/AppSidebar.tsx`)
Added "Portal Pages" menu item with FileText icon

## Features

### Page Management
- **Create**: Add new portal pages with name, slug, content, and template
- **Edit**: Modify existing page details
- **Delete**: Remove pages with confirmation
- **Publish**: Toggle publication status with one click

### Page Properties
- **Name**: Display name for the page
- **Slug**: URL-friendly identifier (e.g., "welcome", "terms")
- **Content**: HTML content for customization
- **Template**: Optional template selector
- **Status**: Published or Draft
- **Published At**: Timestamp of publication

### User Interface
- Clean table layout showing all pages
- Visual status indicators (badges)
- Quick actions for publish/unpublish
- Edit and delete capabilities
- Responsive design
- Loading states
- Toast notifications for all actions

## Usage

### Accessing the Feature
1. Navigate to **Portal Pages** in the sidebar
2. View all existing pages

### Creating a Page
1. Click **New Page** button
2. Fill in the form:
   - Page Name (e.g., "Welcome Page")
   - URL Slug (e.g., "welcome")
   - Template (optional)
   - Content (HTML)
3. Click **Create**

### Editing a Page
1. Click the **Edit** icon on any page row
2. Modify the fields
3. Click **Update**

### Publishing a Page
1. Click the **Eye** icon to publish
2. Click again to unpublish (revert to draft)

### Deleting a Page
1. Click the **Trash** icon
2. Confirm deletion

## Example HTML Content

```html
<h1>Welcome to Our Network</h1>
<p>Please accept the terms and conditions to continue.</p>
<button>Accept & Connect</button>
```

## Backend Requirements

The backend should implement:

```javascript
POST   /api/portal/pages      // Create page
GET    /api/portal/pages      // List all pages
PUT    /api/portal/pages/:id  // Update page
PATCH  /api/portal/pages/:id/publish  // Toggle publish status
DELETE /api/portal/pages/:id  // Delete page (optional)
```

Expected request/response format:

**Create/Update Request:**
```json
{
  "name": "Welcome Page",
  "slug": "welcome",
  "content": "<h1>Welcome...</h1>",
  "template": "default"
}
```

**Response:**
```json
{
  "id": "uuid",
  "name": "Welcome Page",
  "slug": "welcome",
  "content": "<h1>Welcome...</h1>",
  "template": "default",
  "published": false,
  "publishedAt": null,
  "createdAt": "2026-03-07T10:00:00Z",
  "updatedAt": "2026-03-07T10:00:00Z"
}
```

## Testing Checklist

- [ ] Navigate to Portal Pages from sidebar
- [ ] View empty state when no pages exist
- [ ] Create a new page
- [ ] Edit the created page
- [ ] Publish the page
- [ ] Unpublish the page
- [ ] Delete the page
- [ ] Verify all toast notifications work
- [ ] Test with various HTML content
- [ ] Test with different templates

## Next Steps

1. **Backend Integration**: Ensure backend endpoints are implemented
2. **Preview Feature**: Add ability to preview pages before publishing
3. **Template Manager**: Create predefined templates
4. **Version History**: Track page revisions
5. **Bulk Actions**: Publish/unpublish multiple pages at once

## Notes

- The feature is fully integrated into the navigation
- All CRUD operations are supported
- The UI follows the existing design system
- Responsive and mobile-friendly
- Includes loading states and error handling
