# Test WebSocket notifications with PowerShell
# Note: This tests the REST endpoints since PowerShell doesn't have good WebSocket support

$baseUrl = "http://localhost:3000/api"

Write-Host "Testing Notifications API endpoints..." -ForegroundColor Green

# Login with admin user
Write-Host "1. Logging in with admin user..." -ForegroundColor Yellow
$loginData = @{
    email = "testadmin@test.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $token = $loginResponse.accessToken
    $userId = $loginResponse.user._id
    $userEmail = $loginResponse.user.email
    Write-Host "Login successful. Token received." -ForegroundColor Green
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 1: Create a system notification
Write-Host "2. Creating system notification..." -ForegroundColor Yellow
$notificationData = @{
    type = "SYSTEM_ALERT"
    title = "Test Notification"
    message = "This is a test notification from PowerShell"
    userId = $userId
    userEmail = $userEmail
    priority = "HIGH"
    metadata = @{
        source = "PowerShell Test"
        timestamp = (Get-Date).ToString("o")
    }
} | ConvertTo-Json

try {
    $createResponse = Invoke-RestMethod -Uri "$baseUrl/notifications/system" -Method POST -Body $notificationData -ContentType "application/json" -Headers @{Authorization = "Bearer $token"}
    $notificationId = $createResponse._id
    Write-Host "SUCCESS: Notification created with ID: $notificationId" -ForegroundColor Green
} catch {
    Write-Host "FAILED to create notification: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Get user notifications
Write-Host "3. Getting user notifications..." -ForegroundColor Yellow
try {
    $notificationsResponse = Invoke-RestMethod -Uri "$baseUrl/notifications" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Retrieved $($notificationsResponse.meta.total) notifications" -ForegroundColor Green
    Write-Host "Page: $($notificationsResponse.meta.page)/$($notificationsResponse.meta.totalPages)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED to get notifications: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Get unread count
Write-Host "4. Getting unread count..." -ForegroundColor Yellow
try {
    $unreadResponse = Invoke-RestMethod -Uri "$baseUrl/notifications/unread-count" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Unread count is $($unreadResponse.unreadCount)" -ForegroundColor Green
} catch {
    Write-Host "FAILED to get unread count: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Mark notification as read
Write-Host "5. Marking notification as read..." -ForegroundColor Yellow
try {
    $readResponse = Invoke-RestMethod -Uri "$baseUrl/notifications/$notificationId/read" -Method PATCH -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Notification marked as read" -ForegroundColor Green
} catch {
    Write-Host "FAILED to mark as read: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Get unread count again (should be 0)
Write-Host "6. Getting unread count after marking as read..." -ForegroundColor Yellow
try {
    $unreadResponse2 = Invoke-RestMethod -Uri "$baseUrl/notifications/unread-count" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: New unread count is $($unreadResponse2.unreadCount)" -ForegroundColor Green
} catch {
    Write-Host "FAILED to get unread count: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Mark all as read
Write-Host "7. Marking all notifications as read..." -ForegroundColor Yellow
try {
    $markAllResponse = Invoke-RestMethod -Uri "$baseUrl/notifications/mark-all-read" -Method POST -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Marked $($markAllResponse.modifiedCount) notifications as read" -ForegroundColor Green
} catch {
    Write-Host "FAILED to mark all as read: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Get notifications with filters
Write-Host "8. Getting notifications with filters..." -ForegroundColor Yellow
try {
    $filteredResponse = Invoke-RestMethod -Uri "$baseUrl/notifications?isRead=true&priority=HIGH" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Retrieved $($filteredResponse.meta.total) filtered notifications" -ForegroundColor Green
} catch {
    Write-Host "FAILED to get filtered notifications: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 All notification API tests completed!" -ForegroundColor Green
Write-Host "Note: WebSocket real-time functionality requires a WebSocket client library" -ForegroundColor Yellow