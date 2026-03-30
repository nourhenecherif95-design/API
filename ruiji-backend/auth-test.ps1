# Authentication Test Script
$baseUrl = "http://localhost:3000/api"

Write-Host "Testing Authentication..." -ForegroundColor Green

# Login to get token
Write-Host "1. Getting authentication token..." -ForegroundColor Yellow
$loginData = @{
    email = "testadmin@test.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $token = $loginResponse.accessToken
    Write-Host "SUCCESS: Token obtained" -ForegroundColor Green
    Write-Host "User ID: $($loginResponse.user._id)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test protected endpoint
Write-Host "2. Testing protected endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/notifications/unread-count" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Unread count = $($response.unreadCount)" -ForegroundColor Green
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nUse this token in Postman:" -ForegroundColor Yellow
Write-Host "Header: Authorization = Bearer $token" -ForegroundColor Cyan