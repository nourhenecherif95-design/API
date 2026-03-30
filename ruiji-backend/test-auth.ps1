# Quick authentication test
$baseUrl = "http://localhost:3000/api"

Write-Host "Testing authentication..." -ForegroundColor Green

# Test 1: Login to get fresh token
Write-Host "1. Getting fresh authentication token..." -ForegroundColor Yellow
$loginData = @{
    email = "testadmin@test.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $token = $loginResponse.accessToken
    Write-Host "✅ Token obtained successfully" -ForegroundColor Green
    Write-Host "Token: $($token.Substring(0, 50))..." -ForegroundColor Cyan
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Test a protected endpoint
Write-Host "2. Testing protected endpoint..." -ForegroundColor Yellow
try {
    $testResponse = Invoke-RestMethod -Uri "$baseUrl/notifications/unread-count" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "✅ Authentication working! Unread count: $($testResponse.unreadCount)" -ForegroundColor Green
} catch {
    Write-Host "❌ Authentication failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $responseStream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($responseStream)
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
}

# Test 3: Test admin-only endpoint
Write-Host "3. Testing admin-only endpoint..." -ForegroundColor Yellow
$testNotification = @{
    type = "SYSTEM_ALERT"
    title = "Test Auth"
    message = "Testing admin access"
    userId = $loginResponse.user._id
    userEmail = $loginResponse.user.email
} | ConvertTo-Json

try {
    $adminResponse = Invoke-RestMethod -Uri "$baseUrl/notifications/system" -Method POST -Body $testNotification -ContentType "application/json" -Headers @{Authorization = "Bearer $token"}
    Write-Host "✅ Admin access working! Notification ID: $($adminResponse._id)" -ForegroundColor Green
} catch {
    Write-Host "❌ Admin access failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n📋 Postman Instructions:" -ForegroundColor Yellow
Write-Host "1. Add header: Authorization = Bearer $token" -ForegroundColor Cyan
Write-Host "2. Token expires in 15 minutes" -ForegroundColor Cyan
Write-Host "3. For GET requests, set Body to none" -ForegroundColor Cyan
