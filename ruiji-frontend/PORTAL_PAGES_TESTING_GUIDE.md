# 📖 Portal Pages - Complete Testing Guide (How to Test)

## 🎯 What is Portal Pages?

**Portal Pages** (Captive Portal) allows you to create custom web pages that users see when they connect to your network.

**Example uses:**
- Welcome/Login pages for WiFi hotspots
- Terms & Conditions acceptance pages
- Network information pages
- Promotional landing pages

---

## ✅ Before Testing - Make Sure:

### 1. Backend is Running
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

### 2. Frontend is Running
```bash
cd "C:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

### 3. You're Logged In
- Login with: `admin@ruiji.com` / `admin123`
- You should see the dashboard

---

## 🚀 How to Access Portal Pages

### Step 1: Navigate to Portal Pages

In the sidebar, click **"Portal Pages"**

Or go directly to: http://localhost:4000/portal

### Step 2: What You'll See

You'll see a table with columns:
- **Name** - Page name
- **Slug** - URL identifier
- **Template** - Page template
- **Status** - Published/Draft
- **Published At** - When it was published
- **Actions** - Buttons to edit/publish/delete

---

## 📝 Complete Testing Workflow

### Test 1: Create Your First Portal Page

#### Step 1: Click "New Page" Button
Top right corner → Click **"New Page"**

#### Step 2: Fill the Form

**Example 1 - Welcome Page:**
```
Name: Welcome Page
Slug: welcome
Template: default
Content: <h1>Welcome to Our Network!</h1>
         <p>Please accept the terms and conditions to continue.</p>
         <button onclick="alert('Accepted!')">I Accept</button>
```

**Example 2 - Terms & Conditions:**
```
Name: Terms and Conditions
Slug: terms
Template: modern
Content: <h1>Terms & Conditions</h1>
         <h2>1. Acceptable Use</h2>
         <p>You must not misuse the network.</p>
         <h2>2. Security</h2>
         <p>Keep your password safe.</p>
```

**Example 3 - Promotional Page:**
```
Name: Special Offer
Slug: promo
Template: minimal
Content: <h1 style="color: blue;">🎉 Special Offer!</h1>
         <p>Get 50% off your next purchase.</p>
         <img src="https://via.placeholder.com/400x200" alt="Promo">
```

#### Step 3: Click "Create"

Your page will appear in the table!

---

### Test 2: View All Pages

After creating pages, you should see:

| Name | Slug | Template | Status | Published At | Actions |
|------|------|----------|--------|--------------|---------|
| Welcome Page | welcome | default | 📝 Draft | - | 👁️ ✏️ 🗑️ |
| Terms | terms | modern | 📝 Draft | - | 👁️ ✏️ 🗑️ |

---

### Test 3: Publish a Page

#### Step 1: Click Eye Icon (👁️)
On any page row, click the **Eye** icon

#### Step 2: Watch Status Change

The badge should change from:
- **Gray "Draft"** → **Green "Published"**

#### Step 3: Check "Published At" Column

Should now show today's date!

---

### Test 4: Edit a Page

#### Step 1: Click Edit Icon (✏️)
On any page row, click the **Pencil** icon

#### Step 2: Modify Content

Change something, for example:
- Update the name: "Welcome Page v2"
- Add more HTML content

#### Step 3: Click "Update"

Changes should be saved and visible in the table!

---

### Test 5: Unpublish a Page

#### Step 1: Click Eye Icon Again
On a published page, click the **Eye** icon again

#### Step 2: Status Changes Back

**Green "Published"** → **Gray "Draft"**

---

### Test 6: Delete a Page

#### Step 1: Click Delete Icon (🗑️)
On any page, click the **Trash** icon

#### Step 2: Confirm Deletion

A popup will ask: "Are you sure you want to delete this page?"

Click **OK**

#### Step 3: Page Disappears

The page should be removed from the table!

---

## 🧪 Advanced Testing Scenarios

### Scenario A: Create Multiple Pages

Create 5 different pages to test the list view:

1. **Welcome Page** (welcome)
2. **Terms & Conditions** (terms)
3. **Privacy Policy** (privacy)
4. **Contact Us** (contact)
5. **FAQ** (faq)

All should appear in the table, scrollable if needed.

---

### Scenario B: Test Different Templates

Try different template names:
- `default`
- `modern`
- `minimal`
- `custom-template`

These are just labels for now (backend decides how to use them).

---

### Scenario C: Rich HTML Content

Test complex HTML in content:

```html
<div style="padding: 20px; background: #f0f0f0;">
  <h1 style="color: #333;">Welcome!</h1>
  <ul>
    <li>Feature 1</li>
    <li>Feature 2</li>
    <li>Feature 3</li>
  </ul>
  <form>
    <input type="email" placeholder="Your email" />
    <button type="submit">Subscribe</button>
  </form>
</div>
```

---

### Scenario D: Test Empty State

1. Delete ALL pages
2. Should see message: "No portal pages yet. Create your first page!"
3. Click "New Page" to create one

---

## ✅ Testing Checklist

Use this checklist to verify everything works:

### Basic Operations
- [ ] Can access Portal Pages from sidebar
- [ ] See empty state or existing pages
- [ ] Click "New Page" button opens dialog
- [ ] Fill form and create page successfully
- [ ] New page appears in table

### CRUD Operations
- [ ] Can view all pages in table
- [ ] Can edit existing page
- [ ] Changes save correctly
- [ ] Can publish page (Draft → Published)
- [ ] Can unpublish page (Published → Draft)
- [ ] Can delete page
- [ ] Deleted page disappears from table

### UI/UX
- [ ] Loading spinner shows while fetching
- [ ] Success toasts appear after actions
- [ ] Error toasts appear on failures
- [ ] Status badges show correct colors
- [ ] Icons are clickable and work
- [ ] Dialog opens/closes smoothly

### Data Validation
- [ ] Required fields enforced (Name, Slug, Content)
- [ ] Long content works fine
- [ ] Special characters in content work
- [ ] HTML renders correctly

---

## 🎨 Example Pages to Create

### 1. Simple Welcome Page
```
Name: Network Welcome
Slug: welcome
Template: default
Content: 
<h1>Welcome to Ruiji Network</h1>
<p>Free WiFi for our customers</p>
<button>Connect Now</button>
```

### 2. Terms Acceptance Page
```
Name: Terms of Service
Slug: terms
Template: modern
Content:
<h1>Terms of Service</h1>
<p>By using this network, you agree to:</p>
<ol>
  <li>Use it responsibly</li>
  <li>Not engage in illegal activities</li>
  <li>Respect other users</li>
</ol>
<input type="checkbox" id="accept" />
<label for="accept">I accept the terms</label>
```

### 3. Login Page
```
Name: WiFi Login
Slug: login
Template: minimal
Content:
<h2>Login to Continue</h2>
<form>
  <div>
    <label>Email:</label>
    <input type="email" required />
  </div>
  <div>
    <label>Password:</label>
    <input type="password" required />
  </div>
  <button type="submit">Login</button>
</form>
```

### 4. Information Page
```
Name: Network Info
Slug: info
Template: default
Content:
<h1>Network Information</h1>
<table border="1" cellpadding="10">
  <tr><th>Property</th><th>Value</th></tr>
  <tr><td>Speed</td><td>100 Mbps</td></tr>
  <tr><td>Type</td><td>Fiber Optic</td></tr>
  <tr><td>Support</td><td>support@ruiji.com</td></tr>
</table>
```

---

## 🔍 What to Check After Each Action

### After Creating:
- ✅ Page appears in table
- ✅ All data displays correctly
- ✅ Status shows as "Draft"
- ✅ Success toast appears

### After Publishing:
- ✅ Badge changes to green "Published"
- ✅ "Published At" shows date/time
- ✅ Success toast appears

### After Editing:
- ✅ Changes reflect immediately
- ✅ Table updates correctly
- ✅ Success toast appears

### After Deleting:
- ✅ Page removed from table
- ✅ Table re-renders correctly
- ✅ Success toast appears

---

## 💡 Pro Tips

### Tip 1: Use Meaningful Slugs
Slugs are used in URLs, so make them URL-friendly:
- ✅ Good: `welcome`, `terms-and-conditions`
- ❌ Bad: `Welcome Page!!!`, `terms & conditions`

### Tip 2: Test with Real HTML
Paste actual HTML you'd use in production:
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial; }
    .button { background: blue; color: white; }
  </style>
</head>
<body>
  <h1>Welcome</h1>
  <button class="button">Accept</button>
</body>
</html>
```

### Tip 3: Check Responsive Design
Resize browser window to see if table adapts:
- Desktop: Full table view
- Tablet: Scrollable table
- Mobile: Compact layout

### Tip 4: Test Rapid Actions
Try quick succession:
- Create → Edit → Publish → Delete
- Make sure state updates correctly

---

## 🆘 Common Issues & Solutions

### Issue: "Pages don't appear after creating"

**Solution:**
1. Check backend terminal for errors
2. Make sure backend is running
3. Check browser console for errors
4. Try refreshing page (F5)

---

### Issue: "Can't publish pages"

**Solution:**
1. Check if backend endpoint exists
2. Look for errors in browser console
3. Verify backend is running
4. Check network tab in DevTools (F12)

---

### Issue: "Delete doesn't work"

**Solution:**
1. Make sure you clicked confirm dialog
2. Check backend logs
3. Verify DELETE endpoint exists

---

## 📊 Expected Results Summary

After completing all tests, you should have:

✅ **Created** at least 2-3 portal pages  
✅ **Edited** at least 1 page  
✅ **Published** at least 1 page  
✅ **Unpublished** at least 1 page  
✅ **Deleted** at least 1 page  
✅ **Verified** all UI elements work  
✅ **Seen** success/error toasts  
✅ **Tested** both empty and populated states  

---

## 🎉 Success Criteria

You've successfully tested Portal Pages when:

1. ✅ Can create pages without errors
2. ✅ Can edit and see changes
3. ✅ Can publish/unpublish toggle
4. ✅ Can delete pages
5. ✅ All toasts notifications work
6. ✅ Table updates correctly
7. ✅ No console errors
8. ✅ Backend handles all requests

---

## 📖 Related Documentation

- **Feature Overview:** [`PORTAL_PAGES_FEATURE.md`](PORTAL_PAGES_FEATURE.md)
- **Quick Start:** [`PORTAL_QUICK_START.md`](PORTAL_QUICK_START.md)
- **Architecture:** [`PORTAL_ARCHITECTURE.md`](PORTAL_ARCHITECTURE.md)
- **API Fix:** [`API_PATH_FIX.md`](API_PATH_FIX.md)

---

**Start Testing NOW!** 🚀

1. Login to application
2. Go to Portal Pages
3. Create your first page!
4. Follow the tests above!
