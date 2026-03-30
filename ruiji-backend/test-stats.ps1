# Test script for email statistics API endpoint

$baseUrl = "http://localhost:3000/api"

Write-Host "Testing email statistics API endpoint..." -ForegroundColor Green

# Login with admin user
Write-Host "1. Logging in with admin user..." -ForegroundColor Yellow
$loginData = @{
    email = "testadmin@test.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $token = $loginResponse.accessToken
    Write-Host "Login successful. Token received." -ForegroundColor Green
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test the statistics endpoint
Write-Host "2. Testing statistics endpoint..." -ForegroundColor Yellow

# Test 1: Get all statistics
Write-Host "  a) Getting all email statistics..." -ForegroundColor Yellow
try {
    $statsResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/stats" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Statistics retrieved" -ForegroundColor Green
    Write-Host "Total emails: $($statsResponse.summary.totalEmails)" -ForegroundColor Cyan
    Write-Host "Success rate: $($statsResponse.summary.successRate)%" -ForegroundColor Cyan
    Write-Host "Single emails: $($statsResponse.summary.singleEmails)" -ForegroundColor Cyan
    Write-Host "Bulk emails: $($statsResponse.summary.bulkEmails)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Get statistics with date filter
Write-Host "  b) Getting statistics with date filter..." -ForegroundColor Yellow
$startDate = (Get-Date).AddDays(-7).ToString("yyyy-MM-dd")
$endDate = (Get-Date).ToString("yyyy-MM-dd")

try {
    $dateStats = Invoke-RestMethod -Uri "$baseUrl/mailing/stats?startDate=$startDate&endDate=$endDate" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Date-filtered statistics retrieved" -ForegroundColor Green
    Write-Host "Emails in last 7 days: $($dateStats.summary.totalEmails)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Get statistics for specific template
Write-Host "  c) Getting statistics for specific template..." -ForegroundColor Yellow
try {
    $templateStats = Invoke-RestMethod -Uri "$baseUrl/mailing/stats?templateName=history-test-template" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Template statistics retrieved" -ForegroundColor Green
    Write-Host "Template emails: $($templateStats.summary.totalEmails)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Display top templates
Write-Host "  d) Displaying top templates..." -ForegroundColor Yellow
try {
    $statsResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/stats" -Method GET -Headers @{Authorization = "Bearer $token"}
    if ($statsResponse.topTemplates.Count -gt 0) {
        Write-Host "Top Templates:" -ForegroundColor Yellow
        $statsResponse.topTemplates | ForEach-Object {
            Write-Host "  - $($_.templateName): $($_.total) emails (Success: $($_.successRate)%)" -ForegroundColor Cyan
        }
    } else {
        Write-Host "No templates found" -ForegroundColor Yellow
    }
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Display top senders
Write-Host "  e) Displaying top senders..." -ForegroundColor Yellow
try {
    $statsResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/stats" -Method GET -Headers @{Authorization = "Bearer $token"}
    if ($statsResponse.topSenders.Count -gt 0) {
        Write-Host "Top Senders:" -ForegroundColor Yellow
        $statsResponse.topSenders | ForEach-Object {
            Write-Host "  - $($_.email): $($_.total) emails (Success: $($_.successRate)%)" -ForegroundColor Cyan
        }
    } else {
        Write-Host "No senders found" -ForegroundColor Yellow
    }
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "Test completed." -ForegroundColor Green