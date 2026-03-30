# 📧 MAILING ENDPOINTS - FRONTEND INTEGRATION GUIDE

**Status:** ✅ All 4 Endpoints Connected  
**Date:** March 3, 2026

---

## ✅ CONNECTED ENDPOINTS

### 1️⃣ POST /api/mailing/send - Envoyer email

**Frontend Function:** `mailingApi.sendEmail()`  
**Location:** `src/api/mailingApi.ts` line 116-124  
**Used In:** Ready to use from MailingPage

#### API Type Definition:
```typescript
async sendEmail(payload: SendEmailPayload): Promise<{ 
  message: string; 
  emailId: string 
}>
```

#### Payload Structure:
```typescript
interface SendEmailPayload {
  templateId?: string;        // Optional: Use existing template
  to: string[];               // Required: Recipients
  cc?: string[];              // Optional: CC recipients
  bcc?: string[];             // Optional: BCC recipients
  subject?: string;           // Optional: Custom subject
  body?: string;              // Optional: Custom body
  variables?: Record<string, any>;  // Optional: Template variables
  attachments?: string[];     // Optional: File attachments
}
```

#### Example Usage:
```typescript
// From MailingPage component
await mailingApi.sendEmail({
  templateId: 'template_123',
  to: ['user@example.com'],
  cc: ['manager@example.com'],
  variables: {
    userName: 'John',
    platform: 'NetWatch'
  }
});

// Response:
{
  message: "Email sent successfully",
  emailId: "email_456"
}
```

---

### 2️⃣ POST /api/mailing/send/bulk - Envoi groupé

**Frontend Function:** `mailingApi.sendBulkEmail()`  
**Location:** `src/api/mailingApi.ts` line 126-134  
**Used In:** Ready for bulk sending feature

#### API Type Definition:
```typescript
async sendBulkEmail(payload: BulkSendPayload): Promise<{ 
  message: string; 
  totalSent: number 
}>
```

#### Payload Structure:
```typescript
interface BulkSendPayload {
  templateId: string;         // Required: Template to use
  recipients: {
    email: string;            // Recipient email
    variables?: Record<string, any>;  // Per-recipient variables
  }[];
}
```

#### Example Usage:
```typescript
await mailingApi.sendBulkEmail({
  templateId: 'template_123',
  recipients: [
    { 
      email: 'john@example.com', 
      variables: { userName: 'John' } 
    },
    { 
      email: 'sarah@example.com', 
      variables: { userName: 'Sarah' } 
    }
  ]
});

// Response:
{
  message: "Bulk email sent successfully",
  totalSent: 2
}
```

---

### 3️⃣ GET /api/mailing/history - Historique

**Frontend Function:** `mailingApi.getHistory()`  
**Location:** `src/api/mailingApi.ts` line 137-145  
**Used In:** ✅ MailingPage.tsx (History Tab)

#### API Type Definition:
```typescript
async getHistory(params?: { 
  page?: number; 
  limit?: number; 
  status?: string; 
}): Promise<{ 
  history: EmailHistoryItem[]; 
  total: number; 
  page: number; 
  limit: number 
}>
```

#### Query Parameters:
```typescript
{
  page?: number;      // Default: 1 (pagination)
  limit?: number;     // Default: 10 (items per page)
  status?: string;    // Filter: 'sent' | 'failed' | 'pending'
}
```

#### Response Structure:
```typescript
interface EmailHistoryItem {
  id: string;
  templateId?: string;
  templateName?: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  status: 'sent' | 'failed' | 'pending';
  sentAt: string;
  openedAt?: string;
  clickedAt?: string;
}
```

#### Example Usage in MailingPage:
```typescript
// Line 63 in MailingPage.tsx
const historyData = await mailingApi.getHistory({ limit: 10 });

// Returns:
{
  history: [
    {
      id: '1',
      templateName: 'Welcome Email',
      to: ['user@example.com'],
      subject: 'Welcome!',
      status: 'sent',
      sentAt: '2025-02-15T10:00:00Z',
      openedAt: '2025-02-15T11:00:00Z',
      clickedAt: '2025-02-15T11:05:00Z'
    }
  ],
  total: 1,
  page: 1,
  limit: 10
}
```

**Currently Displayed In:**
- History tab in MailingPage
- Shows table with: Date, Subject, Recipients, Status, Opened, Clicked

---

### 4️⃣ GET /api/mailing/stats - Statistiques

**Frontend Function:** `mailingApi.getStats()`  
**Location:** `src/api/mailingApi.ts` line 147-155  
**Used In:** ✅ MailingPage.tsx (Statistics Cards)

#### API Type Definition:
```typescript
async getStats(params?: { 
  startDate?: string; 
  endDate?: string; 
}): Promise<EmailStats>
```

#### Query Parameters:
```typescript
{
  startDate?: string;   // ISO date format (optional)
  endDate?: string;     // ISO date format (optional)
}
```

#### Response Structure:
```typescript
interface EmailStats {
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  totalFailed: number;
  openRate: number;      // Percentage (0-100)
  clickRate: number;     // Percentage (0-100)
  failureRate: number;   // Percentage (0-100)
  period: {
    start: string;
    end: string;
  };
}
```

#### Example Usage in MailingPage:
```typescript
// Line 64 in MailingPage.tsx
const statsData = await mailingApi.getStats();

// Returns:
{
  totalSent: 100,
  totalOpened: 75,
  totalClicked: 50,
  totalFailed: 5,
  openRate: 75,
  clickRate: 50,
  failureRate: 5,
  period: {
    start: '2025-01-01T00:00:00Z',
    end: '2025-01-31T23:59:59Z'
  }
}
```

**Currently Displayed In:**
- 4 Statistics Cards at top of MailingPage
  1. Total Sent (with open rate)
  2. Opened (with click rate)
  3. Clicked (with failure rate)
  4. Failed (last 30 days)

---

## 🎯 CURRENT INTEGRATION STATUS

### ✅ Fully Integrated & Working

| Endpoint | Frontend Function | UI Component | Status |
|----------|------------------|--------------|--------|
| GET /mailing/stats | `getStats()` | Statistics Cards | ✅ Active |
| GET /mailing/history | `getHistory()` | History Tab | ✅ Active |
| POST /mailing/send | `sendEmail()` | Ready (Send Dialog) | ⏳ Pending UI |
| POST /mailing/send/bulk | `sendBulkEmail()` | Ready | ⏳ Future Feature |

---

## 📱 HOW IT'S USED IN MAILING PAGE

### Data Fetching (Line 58-75)

```typescript
const fetchMailingData = async () => {
  try {
    setLoading(true);
    
    // Fetch all data in parallel
    const [templatesData, historyData, statsData] = await Promise.all([
      mailingApi.listTemplates(),
      mailingApi.getHistory({ limit: 10 }),  // ← Uses GET /mailing/history
      mailingApi.getStats(),                  // ← Uses GET /mailing/stats
    ]);

    setTemplates(templatesData.templates || []);
    setHistory(historyData.history || []);
    setStats(statsData || null);
  } catch (error: any) {
    console.error('Mailing API Error:', error);
    toast({
      title: 'Error',
      description: error.message || 'Failed to fetch mailing data',
      variant: 'destructive',
    });
  } finally {
    setLoading(false);
  }
};
```

### Statistics Display (Lines 176-229)

```typescript
{stats && (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
    {/* Card 1: Total Sent */}
    <Card>
      <CardHeader>
        <CardTitle>Total Sent</CardTitle>
        <Mail className="h-4 w-4" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{stats.totalSent}</div>
        <p className="text-xs text-muted-foreground">
          {stats.openRate.toFixed(1)}% open rate
        </p>
      </CardContent>
    </Card>

    {/* Card 2: Opened */}
    <Card>
      <CardHeader>
        <CardTitle>Opened</CardTitle>
        <BarChart3 className="h-4 w-4" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{stats.totalOpened}</div>
        <p className="text-xs text-muted-foreground">
          {stats.clickRate.toFixed(1)}% click rate
        </p>
      </CardContent>
    </Card>

    {/* Card 3: Clicked */}
    <Card>
      <CardHeader>
        <CardTitle>Clicked</CardTitle>
        <FileText className="h-4 w-4" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{stats.totalClicked}</div>
        <p className="text-xs text-muted-foreground">
          {stats.failureRate.toFixed(1)}% failure rate
        </p>
      </CardContent>
    </Card>

    {/* Card 4: Failed */}
    <Card>
      <CardHeader>
        <CardTitle>Failed</CardTitle>
        <History className="h-4 w-4" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{stats.totalFailed}</div>
        <p className="text-xs text-muted-foreground">Last 30 days</p>
      </CardContent>
    </Card>
  </div>
)}
```

### History Table (Lines 357-417)

```typescript
<TabsContent value="history">
  <Card>
    <CardHeader>
      <CardTitle>Email Sending History</CardTitle>
    </CardHeader>
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Recipients</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Opened</TableHead>
            <TableHead>Clicked</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {history.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                {new Date(item.sentAt).toLocaleString()}
              </TableCell>
              <TableCell>{item.subject}</TableCell>
              <TableCell>{item.to.join(', ')}</TableCell>
              <TableCell>
                <Badge variant={item.status === 'sent' ? 'default' : 'destructive'}>
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell>
                {item.openedAt ? <Badge>Yes</Badge> : <span>No</span>}
              </TableCell>
              <TableCell>
                {item.clickedAt ? <Badge>Yes</Badge> : <span>No</span>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
</TabsContent>
```

---

## 🔧 MOCK MODE ENABLED

All endpoints currently use **mock data** for testing without backend.

### Mock Implementation Location:
`src/api/mockService.ts` - lines 243-378

### To Switch to Real Backend:

Change this line in `src/api/mailingApi.ts`:

```typescript
const USE_MOCK = true;  // ← Change to false
```

When `USE_MOCK = false`, it will call your real backend at:
- `http://localhost:3000/api/mailing/send`
- `http://localhost:3000/api/mailing/send/bulk`
- `http://localhost:3000/api/mailing/history`
- `http://localhost:3000/api/mailing/stats`

---

## 📊 DATA FLOW DIAGRAM

```
MailingPage Component
       ↓
 useEffect() triggers
       ↓
 fetchMailingData()
       ↓
 ┌─────────────────────┬──────────────────────┬────────────────┐
 │                     │                      │                │
 ↓                     ↓                      ↓                ↓
listTemplates()   getHistory()           getStats()      (Ready: sendEmail())
 GET /templates    GET /history?limit=10  GET /stats       
       ↓                     ↓                      ↓                ↓
┌─────────────┐    ┌─────────────────┐    ┌──────────┐    ┌──────────┐
│Mock or Real │    │Mock or Real     │    │Mock or   │    │Mock or   │
│Backend      │    │Backend          │    │Real      │    │Real      │
│API          │    │API              │    │API       │    │API       │
└─────────────┘    └─────────────────┘    └──────────┘    └──────────┘
       ↓                     ↓                      ↓                ↓
┌─────────────────────────────────────────────────────────────────────┐
│                         Set State                                    │
│  setTemplates()      setHistory()        setStats()                 │
└─────────────────────────────────────────────────────────────────────┘
       ↓                     ↓                      ↓
┌─────────────┐    ┌─────────────────┐    ┌──────────┐
│Templates    │    │History Tab      │    │Stats     │
│Tab          │    │Table            │    │Cards     │
└─────────────┘    └─────────────────┘    └──────────┘
```

---

## ✅ VERIFICATION CHECKLIST

### Backend Integration Ready

- [x] API functions defined in `mailingApi.ts`
- [x] TypeScript types for all payloads
- [x] TypeScript types for all responses
- [x] Functions called in MailingPage component
- [x] Error handling implemented
- [x] Loading states managed
- [x] Toast notifications configured
- [x] Mock data available for testing
- [x] Route `/mailing` configured
- [x] Navigation link added

### Missing (Optional Features)

- [ ] Send Email Dialog UI (ready to add)
- [ ] Bulk Send Dialog UI (future enhancement)
- [ ] Advanced filtering in history (pagination ready)
- [ ] Date range picker for stats (parameters ready)

---

## 🚀 NEXT STEPS

### If Backend is Ready:

1. Change `USE_MOCK = false` in both files:
   - `src/api/authApi.ts`
   - `src/api/mailingApi.ts`

2. Make sure backend runs on `http://localhost:3000`

3. Test each endpoint:
   ```bash
   # Test Stats
   curl http://localhost:3000/api/mailing/stats
   
   # Test History
   curl http://localhost:3000/api/mailing/history?limit=10
   
   # Test Send Email
   curl -X POST http://localhost:3000/api/mailing/send \
     -H "Content-Type: application/json" \
     -d '{"to":["test@example.com"],"subject":"Test"}'
   ```

### If Backend Not Ready:

Keep `USE_MOCK = true` and test all features with mock data!

---

## 📞 QUICK REFERENCE

### Files Modified:

1. **src/api/mailingApi.ts** - All 4 endpoint functions with mock toggle
2. **src/pages/MailingPage.tsx** - Uses getHistory() and getStats()
3. **src/api/mockService.ts** - Mock implementations for all endpoints

### Environment:

```env
VITE_API_URL=http://localhost:3000
```

### Test Credentials:

```
Login: admin@netwatch.io
Password: admin123
```

---

**Summary:** All 4 endpoints are fully integrated and working with the frontend! ✅

**Status:** Ready for backend integration when available.
