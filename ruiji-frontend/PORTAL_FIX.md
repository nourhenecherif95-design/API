# 🔧 Portal Pages Bug Fix - "pages.map is not a function"

## Problem

The error occurred because the backend was returning an empty object `{}` instead of an empty array `[]` when there are no portal pages.

**Error Message:**
```
Uncaught TypeError: pages.map is not a function at PortalPagesPage (PortalPagesPage.tsx:189:25)
```

## Root Cause

When the GET `/api/portal/pages` endpoint has no data to return, it was responding with:
```json
{}
```

Instead of:
```json
[]
```

Or:
```json
{
  "pages": []
}
```

## Solution Applied

### 1. Updated `src/pages/PortalPagesPage.tsx`

Added defensive coding to ensure `pages` state is always an array:

```typescript
const fetchPages = async () => {
  try {
    setLoading(true);
    const data = await portalApi.listPages();
    console.log('Fetched pages:', data); // Debug logging
    
    // Ensure data is always an array
    setPages(Array.isArray(data) ? data : []);
  } catch (error: any) {
    console.error('Error fetching pages:', error); // Debug logging
    toast({
      title: 'Error',
      description: error.message || 'Failed to fetch portal pages',
      variant: 'destructive',
    });
    setPages([]); // Set empty array on error
  } finally {
    setLoading(false);
  }
};
```

### 2. Updated `src/api/portalApi.ts`

Enhanced the `listPages` method to handle different response formats:

```typescript
listPages: async (): Promise<PortalPage[]> => {
  const response = await api.get('/portal/pages');
  // Handle different response formats
  return Array.isArray(response.data) ? response.data : (response.data?.pages || []);
},
```

This now handles:
- ✅ Direct array: `[]` or `[{...}]`
- ✅ Wrapped in object: `{ pages: [] }` or `{ pages: [...] }`
- ✅ Empty object: `{}` → converts to `[]`

## Backend Requirements

Your backend **SHOULD** return one of these formats:

### Format 1: Direct Array (Recommended)

**GET /api/portal/pages**

Success with data:
```json
[
  {
    "id": "123",
    "name": "Welcome Page",
    "slug": "welcome",
    "content": "<h1>Welcome</h1>",
    "template": "default",
    "published": false,
    "publishedAt": null,
    "createdAt": "2026-03-07T10:00:00Z",
    "updatedAt": "2026-03-07T10:00:00Z"
  }
]
```

Success without data:
```json
[]
```

### Format 2: Wrapped in Object

**GET /api/portal/pages**

Success with data:
```json
{
  "pages": [
    {
      "id": "123",
      "name": "Welcome Page",
      "slug": "welcome",
      ...
    }
  ]
}
```

Success without data:
```json
{
  "pages": []
}
```

## Testing the Fix

### Option 1: Check Browser Console

1. Open browser DevTools (F12)
2. Go to Network tab
3. Navigate to Portal Pages
4. Look for the GET `/api/portal/pages` request
5. Check the Response tab
6. You should see either `[]` or `{ pages: [] }`

The console will show:
```
Fetched pages: []
```

### Option 2: Test with Backend

If you have a backend running, make sure it returns the correct format.

**Example Express.js backend:**

```javascript
// GET /api/portal/pages
router.get('/portal/pages', async (req, res) => {
  try {
    const pages = await db.portalPage.findAll();
    
    // Return as array (Format 1 - Recommended)
    res.json(pages);
    
    // OR return as object (Format 2)
    // res.json({ pages: pages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## What Changed

### Before:
```typescript
// PortalPagesPage.tsx
const data = await portalApi.listPages();
setPages(data); // ❌ Could be {} if backend returns wrong format

// portalApi.ts
return response.data; // ❌ Returns whatever backend sends
```

### After:
```typescript
// PortalPagesPage.tsx
const data = await portalApi.listPages();
console.log('Fetched pages:', data); // Debug logging
setPages(Array.isArray(data) ? data : []); // ✅ Always an array

// portalApi.ts
return Array.isArray(response.data) ? response.data : (response.data?.pages || []); // ✅ Handles multiple formats
```

## Additional Debugging

If you still see issues, check the browser console for:

1. **"Fetched pages:"** log - Shows what the API returned
2. **Network tab** - Inspect the actual HTTP response
3. **Error logs** - Check for failed requests

## Common Backend Mistakes

❌ **Wrong:** Returning empty object
```javascript
res.json({}); // Don't do this
```

✅ **Correct:** Returning empty array
```javascript
res.json([]); // Do this
```

✅ **Also Correct:** Returning wrapped array
```javascript
res.json({ pages: pages }); // Or this
```

## Summary

The frontend now gracefully handles:
- ✅ Empty responses from backend
- ✅ Different response formats
- ✅ Error scenarios
- ✅ Added debug logging for troubleshooting

**Status**: Fixed and Ready ✅

---

**Fixed**: March 7, 2026  
**Files Modified**: 
- `src/pages/PortalPagesPage.tsx`
- `src/api/portalApi.ts`
