# 🎭 Testing Portal Pages - Quick Guide

## Current Status

I've enabled **Mock Data Mode** so you can test the UI immediately without needing a backend server!

## What to Do Now

### 1. Restart Your Frontend

Since I just added mock data, you need to restart the dev server:

```bash
# Stop the current server (Ctrl+C)
# Then restart
npm run dev
```

### 2. Navigate to Portal Pages

Once restarted:
1. Login to the application
2. Click **"Portal Pages"** in the sidebar
3. You should now see **2 sample pages**!

## What You'll See

The mock data includes 2 example portal pages:

### Page 1: Welcome Page
- **Status**: Published ✅
- **Slug**: welcome
- **Template**: default
- **Content**: Sample welcome message HTML

### Page 2: Terms & Conditions  
- **Status**: Draft 📝
- **Slug**: terms
- **Template**: modern
- **Content**: Sample terms HTML

## Test All Features

With mock data enabled, you can test:

✅ **View Pages** - See the list of pages
✅ **Create New Page** - Add a new page (won't persist after refresh)
✅ **Edit Page** - Modify existing pages (won't persist)
✅ **Publish/Unpublish** - Toggle status (won't persist)
❌ **Delete** - Works but won't persist
❌ **Persistence** - Changes reset on page refresh (because no backend)

## Console Messages

When using mock data, you'll see in console:
```
🎭 Using MOCK data for testing
Fetched pages: Array(2) [...]
```

Instead of:
```
📡 Fetching from real API...
Error fetching pages: AxiosError: Network Error
```

## Switch Back to Real API

When your backend is ready:

1. **Edit `.env` file:**
```
VITE_USE_MOCK_DATA=false
```

2. **Restart frontend:**
```bash
npm run dev
```

3. **Make sure backend is running on port 3000**

## How Mock Data Works

The code checks the environment variable:

```typescript
const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';

if (useMock) {
  // Return mock data
  setPages(MOCK_PAGES);
} else {
  // Call real API
  const data = await portalApi.listPages();
  setPages(data);
}
```

## Next Steps

### For Testing UI:
Keep `VITE_USE_MOCK_DATA=true` and:
- Test all UI interactions
- Verify the interface works
- Check responsive design
- Try creating/editing pages

### For Production:
When backend is ready:
1. Set `VITE_USE_MOCK_DATA=false`
2. Start your backend server
3. Test with real API calls

## Files Modified

- ✅ `src/pages/PortalPagesPage.tsx` - Added mock data support
- ✅ `.env` - Enabled mock data mode
- ✅ `.env.example` - Added mock data option

## Remove Mock Data Later

When you don't need it anymore:

1. Delete or comment out the line in `.env`:
```
# VITE_USE_MOCK_DATA=true
```

2. Or set it to false:
```
VITE_USE_MOCK_DATA=false
```

---

**Ready to Test!** 🚀

Restart your frontend and enjoy testing the Portal Pages interface!
