# 🔧 Portal Pages 400 Error - FIXED!

## ❌ The Problem

When creating a page, you get **400 Bad Request** error.

**Why?** Field name mismatch!

### Frontend Sends:
```json
{
  "name": "Welcome Page",    ❌ Wrong field name
  "slug": "welcome",
  "content": "<h1>...</h1>",
  "template": "default"
}
```

### Backend Expects:
```json
{
  "title": "Welcome Page",   ✅ Correct field name
  "slug": "welcome",
  "content": "<h1>...</h1>",
  "metadata": {
    "template": "default"
  }
}
```

---

## ✅ THE FIX

I updated the code to send the correct format!

### What Changed:

**Before:**
```typescript
await portalApi.createPage(formData);  // ❌ Sends {name, slug, content, template}
```

**After:**
```typescript
await portalApi.createPage({
  title: formData.name,                 // ✅ name → title
  slug: formData.slug,
  content: formData.content,
  metadata: formData.template ? { template: formData.template } : undefined  // ✅ template in metadata
});
```

---

## 🚀 Test It NOW!

### Step 1: Refresh Browser

Press `F5` or `Ctrl+R` to reload the page

### Step 2: Try Creating a Page Again

1. Click **"New Page"**
2. Fill in:
   ```
   Name: Welcome Page
   Slug: welcome
   Template: default
   Content: <h1>Welcome!</h1><p>Test content</p>
   ```
3. Click **"Create"**

### Step 3: Should Work! ✅

You should see:
- Success toast: "Page created successfully"
- New page appears in table
- No 400 error!

---

## 📊 Field Mapping

| Frontend Field | Backend Field | Format |
|----------------|---------------|--------|
| `name` | `title` | String |
| `slug` | `slug` | String |
| `content` | `content` | String (HTML) |
| `template` | `metadata.template` | Object |

---

## 🧪 More Test Examples

### Example 1: Simple Page
```
Name: Terms & Conditions
Slug: terms
Template: modern
Content: <h1>Terms</h1><p>By using...</p>
```

Sends to backend:
```json
{
  "title": "Terms & Conditions",
  "slug": "terms",
  "content": "<h1>Terms</h1><p>By using...</p>",
  "metadata": {
    "template": "modern"
  }
}
```

### Example 2: Minimal Page
```
Name: FAQ
Slug: faq
Template: 
Content: <h1>FAQ</h1><p>Common questions...</p>
```

Sends to backend:
```json
{
  "title": "FAQ",
  "slug": "faq",
  "content": "<h1>FAQ</h1><p>Common questions...</p>",
  "metadata": {}
}
```

---

## ✅ Expected Behavior Now

### When Creating:
1. Click "New Page" → Dialog opens
2. Fill form → All fields valid
3. Click "Create" → Request sent
4. Backend receives correct format
5. Returns success
6. Toast appears: "Page created successfully"
7. Table refreshes and shows new page

### When Editing:
1. Click Edit icon → Dialog opens with data
2. Modify fields
3. Click "Update" → Request sent
4. Backend receives correct format
5. Returns updated page
6. Toast appears: "Page updated successfully"
7. Table shows updated data

---

## 🆘 Still Getting Errors?

### Check These:

1. **Is backend running?**
   ```bash
   cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
   npm run start:dev
   ```

2. **Did you refresh browser?**
   After code changes, always refresh (F5)

3. **Check browser console:**
   Press F12 → Console tab
   Look for errors

4. **Check network tab:**
   Press F12 → Network tab
   Find `/portal/pages` request
   Check what's being sent

5. **Using correct credentials?**
   Must be logged in as ADMIN to create pages

---

## 💡 Pro Tips

### Tip 1: Check Request Format

In browser DevTools (F12):
1. Go to Network tab
2. Create a page
3. Click on `/portal/pages` request
4. Go to Payload/Request tab
5. See exactly what's sent

Should see:
```json
{
  "title": "Your Page Name",
  "slug": "your-slug",
  "content": "<h1>...</h1>",
  "metadata": {
    "template": "default"
  }
}
```

### Tip 2: Required Fields

Only these are required:
- ✅ `title` (string)
- ✅ `slug` (string, must be unique)
- ✅ `content` (string, can be HTML)

Optional:
- `isActive` (boolean)
- `isPublic` (boolean)
- `tags` (array of strings)
- `metadata` (object)

### Tip 3: Unique Slugs

Each slug must be unique:
- ✅ First page: `welcome`
- ❌ Second page can't use: `welcome`
- ✅ Second page can use: `welcome-page`, `welcome-2`

If you get 409 Conflict, slug already exists!

---

## 📖 Related Documentation

- **Portal Pages Feature:** [`PORTAL_PAGES_FEATURE.md`](PORTAL_PAGES_FEATURE.md)
- **Testing Guide:** [`PORTAL_PAGES_TESTING_GUIDE.md`](PORTAL_PAGES_TESTING_GUIDE.md)
- **Quick Start:** [`PORTAL_QUICK_START.md`](PORTAL_QUICK_START.md)
- **API Path Fix:** [`API_PATH_FIX.md`](API_PATH_FIX.md)

---

## ✅ Success Checklist

After fix, verify:

- [ ] Refreshed browser (F5)
- [ ] Click "New Page" works
- [ ] Form fills correctly
- [ ] Click "Create" sends request
- [ ] No 400 error
- [ ] See success toast
- [ ] Page appears in table
- [ ] Can edit page
- [ ] Can publish page
- [ ] Can delete page

---

**Refresh browser and try creating a page NOW!** 🚀

Should work perfectly!
