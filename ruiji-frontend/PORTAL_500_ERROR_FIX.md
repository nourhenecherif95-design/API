# 🔧 Portal Pages 500 Error - Complete Fix Guide

## ❌ The Problems

You have **3 different errors**:

### 1. **401 Unauthorized** on Fetch Pages
```
:3000/api/portal/pages?page=1&limit=100:1  
Failed with status 401 (Unauthorized)
```

**Cause:** Authentication token not being sent or expired

### 2. **500 Internal Server Error** with `undefined`
```
:3000/api/portal/pages/undefined/publish:1  
Failed with status 500
:3000/api/portal/pages/undefined:1  
Failed with status 500
```

**Cause:** Page ID is `undefined` - pages don't have proper IDs from backend

### 3. **Field Mismatch** 
Backend returns: `{ _id, title, slug, ... }`  
Frontend expects: `{ id, name, slug, ... }`

---

## ✅ COMPLETE FIX

### Solution 1: Map Backend Response to Frontend Format

Create a mapper function in `PortalPagesPage.tsx`:

```typescript
// Add this helper function at top of component
const mapBackendPageToFrontend = (backendPage: any): PortalPage => {
  return {
    id: backendPage._id || backendPage.id,  // Handle both _id and id
    name: backendPage.title || backendPage.name,  // title → name
    slug: backendPage.slug,
    content: backendPage.content,
    template: backendPage.metadata?.template || undefined,  // Extract from metadata
    published: backendPage.isPublic || backendPage.published || false,
    publishedAt: backendPage.publishedAt,
    createdAt: backendPage.createdAt,
    updatedAt: backendPage.updatedAt
  };
};

// Update fetchPages to use mapper
const fetchPages = async () => {
  try {
    setLoading(true);
    const data = await portalApi.listPages();
    
    // Map backend format to frontend format
    const mappedPages = data.map(page => mapBackendPageToFrontend(page));
    
    console.log('Fetched pages:', mappedPages);
    setPages(mappedPages);
  } catch (error: any) {
    console.error('Error fetching pages:', error);
    toast({
      title: 'Error',
      description: error.message || 'Failed to fetch portal pages',
      variant: 'destructive',
    });
    setPages([]);
  } finally {
    setLoading(false);
  }
};
```

### Solution 2: Fix Create/Update to Use Correct Format

```typescript
const handleSubmit = async () => {
  try {
    if (editingPage) {
      // UPDATE
      await portalApi.updatePage(editingPage.id, {
        title: formData.name,  // name → title
        slug: formData.slug,
        content: formData.content,
        metadata: formData.template ? { template: formData.template } : undefined
      });
      toast({
        title: 'Success',
        description: 'Page updated successfully',
      });
    } else {
      // CREATE
      await portalApi.createPage({
        title: formData.name,  // name → title
        slug: formData.slug,
        content: formData.content,
        metadata: formData.template ? { template: formData.template } : undefined
      });
      toast({
        title: 'Success',
        description: 'Page created successfully',
      });
    }
    setDialogOpen(false);
    fetchPages(); // Re-fetch to get updated list
  } catch (error: any) {
    console.error('Create/Update error:', error);
    toast({
      title: 'Error',
      description: error.response?.data?.message || error.message || 'Failed to save page',
      variant: 'destructive',
    });
  }
};
```

### Solution 3: Fix Publish/Delete to Check ID

```typescript
const handlePublish = async (id: string) => {
  if (!id) {
    console.error('Cannot publish: Page ID is undefined');
    toast({
      title: 'Error',
      description: 'Invalid page',
      variant: 'destructive',
    });
    return;
  }
  
  try {
    await portalApi.publishPage(id);
    toast({
      title: 'Success',
      description: 'Page published successfully',
    });
    fetchPages();
  } catch (error: any) {
    toast({
      title: 'Error',
      description: error.message || 'Failed to publish page',
      variant: 'destructive',
    });
  }
};

const handleDelete = async (id: string) => {
  if (!id) {
    console.error('Cannot delete: Page ID is undefined');
    toast({
      title: 'Error',
      description: 'Invalid page',
      variant: 'destructive',
    });
    return;
  }
  
  if (!confirm('Are you sure you want to delete this page?')) return;
  
  try {
    await portalApi.deletePage(id);
    toast({
      title: 'Success',
      description: 'Page deleted successfully',
    });
    fetchPages();
  } catch (error: any) {
    toast({
      title: 'Error',
      description: error.message || 'Failed to delete page',
      variant: 'destructive',
    });
  }
};
```

---

## 🔄 Field Mapping Reference

| Frontend Field | Backend Field | Notes |
|----------------|---------------|-------|
| `id` | `_id` or `id` | MongoDB uses `_id` |
| `name` | `title` | Different naming |
| `slug` | `slug` | Same |
| `content` | `content` | Same |
| `template` | `metadata.template` | Nested in object |
| `published` | `isPublic` or `published` | Different naming |
| `publishedAt` | `publishedAt` | Same |
| `createdAt` | `createdAt` | Same |
| `updatedAt` | `updatedAt` | Same |

---

## 🚀 Quick Test Steps

### Step 1: Refresh Browser
Press `F5`

### Step 2: Open Console (F12)
Watch for logs

### Step 3: Try to Fetch Pages
Navigate to Portal Pages

Console should show:
```javascript
📡 Fetching from real API...
Mapped pages: Array(3) [{id: "...", name: "...", ...}, ...]
```

### Step 4: Check if Pages Display
Table should show pages with correct data

### Step 5: Try Creating Page
Create new page → Should work without 500 error

### Step 6: Try Actions
- Publish button → No more `undefined` in URL
- Edit button → Should have valid ID
- Delete button → Should have valid ID

---

## 💡 Debugging Tips

### Check What Backend Returns

In browser console after fetch:
```javascript
// Look at raw response
console.log('Raw backend data:', data);

// Check field names
console.log('Has _id?', '_id' in data[0]);
console.log('Has title?', 'title' in data[0]);
console.log('Has id?', 'id' in data[0]);
console.log('Has name?', 'name' in data[0]);
```

### Check Network Tab

1. F12 → Network tab
2. Click on `/portal/pages` request
3. Go to Response tab
4. See exact JSON structure

Should look like:
```json
{
  "_id": "65abc123...",
  "title": "Welcome Page",
  "slug": "welcome",
  "content": "<h1>...</h1>",
  "metadata": {
    "template": "default"
  },
  "isPublic": false,
  "createdAt": "2026-03-07T...",
  "updatedAt": "2026-03-07T..."
}
```

---

## ✅ Expected Behavior After Fix

```
1. Navigate to Portal Pages
   ↓
2. GET /api/portal/pages → 200 OK ✅
   ↓
3. Backend returns: [{_id, title, ...}, ...] ✅
   ↓
4. Mapper converts to: [{id, name, ...}, ...] ✅
   ↓
5. Table displays correctly ✅
   ↓
6. Each row has valid ID ✅
   ↓
7. Publish/Edit/Delete work ✅
```

---

## 🆘 Still Issues?

### If 401 Unauthorized Persists:

Check if token is being sent:

In Network tab:
1. Click `/portal/pages` request
2. Go to Headers tab
3. Check Request Headers for:
   ```
   Authorization: Bearer eyJhbGc...
   ```

If missing → Auth store not working properly

### If 500 Errors Persist:

Check backend logs in terminal:
```
Error: Cannot read property 'publish' of undefined
```

This means ID is still undefined → Check mapper

---

## 📖 Related Fixes

- **API Path Fix:** [`API_PATH_FIX.md`](API_PATH_FIX.md)
- **400 Error Fix:** [`PORTAL_400_FIX.md`](PORTAL_400_FIX.md)
- **Still 400 Fix:** [`PORTAL_STILL_400_FIX.md`](PORTAL_STILL_400_FIX.md)

---

**Apply mapper function and test - all errors should be gone!** 🚀
