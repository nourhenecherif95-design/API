# 🔧 Bulk Email 400 Error - See Exact Error Message

## ❌ The Problem

When you try to send bulk email, you get:
```
Request failed with status code 400
```

But you want to see the **exact error message** from the backend to understand what's wrong!

---

## ✅ FIXED - Better Error Display

### What Was Added:

1. **Detailed Console Logging**
   - Shows exactly what payload is being sent
   - Shows template ID and name
   - Shows recipients list

2. **Better Error Messages**
   - Extracts exact error from backend response
   - Shows different messages for 400, 401, 500 errors
   - Displays in toast notification

3. **Template ID Support**
   - Now sends BOTH `templateId` and `templateName`
   - Works with any backend format

---

## 🚀 Testi Dork!

### Step 1: Refresh Browser
Press `F5`

### Step 2: Open Console (F12)
Keep it open while testing

### Step 3: Go to Mailing Page
Click "Mailing"

### Step 4: Click "Bulk Send"
Button → Dialog opens

### Step 5: Select Template
Choose from dropdown

### Step 6: Enter Recipients
Format:
```
test@example.com,John,Doe
another@test.com,Jane,Smith
```

### Step 7: Click Send
Watch console for detailed logs!

---

## 📊 Console Logs You'll See:

### Before Sending:
```javascript
📋 Dropdown changed - Selected ID: 65abc...
📋 Does ID exist in templates? true
```

### When Sending:
```javascript
📧 Sending bulk email with: {
  templateName: "Welcome Email",
  templateId: "65abc123...",
  recipientsCount: 2,
  recipients: [
    { email: "test@example.com", variables: {...} },
    { email: "another@test.com", variables: {...} }
  ]
}
```

### Payload Sent:
```javascript
📨 Payload being sent: {
  templateId: "65abc123...",
  templateName: "Welcome Email",
  recipients: [...]
}
```

---

## 🔍 If You Get 400 Error:

Console will show:
```javascript
❌ Bulk send error: AxiosError: Request failed with status code 400
Response status: 400
Response data: {
  message: "Template not found",  // ← EXACT ERROR!
  error: "Bad Request",
  statusCode: 400
}
400 Error details: {...}
```

Toast will display:
```
Error: Template not found  // ← Exact backend message!
```

---

## 💡 Common 400 Errors:

### Error 1: "Template not found"
**Cause:** Backend can't find template by ID or name

**Solution:** 
- Check if template exists
- Try using template NAME instead of ID
- Or recreate template

### Error 2: "Invalid recipient format"
**Cause:** Recipients not formatted correctly

**Solution:**
- Use format: `email,name,value`
- One per line
- Email is required, others optional

### Error 3: "No recipients provided"
**Cause:** Empty recipients list

**Solution:**
- Add at least one email address

### Error 4: "Missing required fields"
**Cause:** Backend expects specific fields

**Solution:**
- Check backend DTO requirements
- Usually needs: `templateId` OR `templateName`, `recipients`

---

## 🎯 How to Debug:

### 1. Check Console Logs
```javascript
// Look for this:
📨 Payload being sent: {...}

// Verify:
- templateId exists and is valid
- templateName matches backend
- recipients array has correct format
```

### 2. Check Network Tab
1. F12 → Network
2. Click on `/mailing/send/bulk` request
3. Go to Payload tab
4. See exactly what was sent
5. Go to Response tab
6. See exact error from backend!

### 3. Check Backend Logs
In backend terminal, look for:
```
[Nest] XXXXX  - ... ERROR   POST /api/mailing/send/bulk 400
Error details: ...
```

---

## ✅ Expected Flow After Fix:

```
1. Select template
   ↓
2. Enter recipients
   ↓
3. Click "Send"
   ↓
4. Console shows payload
   ↓
5. API call to backend
   ↓
6. Success! → Toast: "Bulk email sent to X recipients"
   
   OR
   
   400 Error → Toast shows EXACT error message
```

---

## 🆘 Still Getting 400?

### Scenario A: Backend Expects Only templateId

If backend wants ONLY `templateId`, modify payload:

```typescript
const payload = {
  templateId: selectedTemplate.id || selectedTemplate._id,
  recipients,
};
```

### Scenario B: Backend Expects Only templateName

If backend wants ONLY `templateName`:

```typescript
const payload = {
  templateName: selectedTemplate.name,
  recipients,
};
```

### Scenario C: Recipients Format Wrong

Backend might expect different format. Check backend DTO:

```typescript
// In backend mailing.dto.ts
export class SendBulkEmailDto {
  @ApiProperty()
  templateName: string;  // ← Maybe expects this?
  
  @ApiProperty()
  recipients: Array<{
    email: string;
    variables?: Record<string, any>;
  }>;
}
```

---

## 📖 Quick Reference:

### What Backend Might Expect:

**Option 1: By ID**
```json
{
  "templateId": "65abc123...",
  "recipients": [...]
}
```

**Option 2: By Name**
```json
{
  "templateName": "Welcome Email",
  "recipients": [...]
}
```

**Option 3: Both (Our Current Fix)**
```json
{
  "templateId": "65abc123...",
  "templateName": "Welcome Email",
  "recipients": [...]
}
```

---

## 💬 What to Share for Help:

If asking for help, provide:

1. **Console log** of payload being sent
2. **Network tab** screenshot of request
3. **Network tab** screenshot of response/error
4. **Backend error message** from toast
5. **Backend logs** if accessible

This will help identify the issue immediately!

---

## 🎁 Bonus: Test with Single Email First

Before bulk send, test single email:

1. Go to "Single Send" tab
2. Select template
3. Enter ONE test email
4. Send

If single works but bulk doesn't → Recipients format issue  
If both fail → Template/backend issue

---

**Refresh (F5), try sending, w chouf console l error exact!** 🔍

The exact backend error message will now display in the toast notification!
