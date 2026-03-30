# Test script for email history API endpoint

$baseUrl = "http://localhost:3000/api"

Write-Host "Testing email history API endpoint..." -ForegroundColor Green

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

# Create a test template if it doesn't exist
Write-Host "2. Creating test template..." -ForegroundColor Yellow
$templateData = @{
    name = "history-test-template"
    subject = "Test Email for History - {{userName}}"
    body = "Hello {{userName}}, this is a test email for history tracking."
    isActive = $true
} | ConvertTo-Json

try {
    $templateResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/templates" -Method POST -Body $templateData -ContentType "application/json" -Headers @{Authorization = "Bearer $token"}
    Write-Host "Template created successfully" -ForegroundColor Green
} catch {
    Write-Host "Template might already exist" -ForegroundColor Yellow
}

# Send a test email to generate history
Write-Host "3. Sending test email..." -ForegroundColor Yellow
$sendData = @{
    templateName = "history-test-template"
    to = "test@example.com"
    variables = @{
        userName = "Test User"
    }
} | ConvertTo-Json

try {
    $sendResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/send" -Method POST -Body $sendData -ContentType "application/json" -Headers @{Authorization = "Bearer $token"}
    Write-Host "Test email sent successfully" -ForegroundColor Green
} catch {
    Write-Host "Failed to send test email: $($_.Exception.Message)" -ForegroundColor Red
}

# Send a bulk email to generate more history
Write-Host "4. Sending bulk test emails..." -ForegroundColor Yellow
$bulkData = @{
    templateName = "history-test-template"
    recipients = @(
        @{
            email = "user1@example.com"
            variables = @{
                userName = "User One"
            }
        },
        @{
            email = "user2@example.com"
            variables = @{
                userName = "User Two"
            }
        }
    )
    commonVariables = @{
        companyName = "Test Company"
    }
} | ConvertTo-Json -Depth 3

try {
    $bulkResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/send/bulk" -Method POST -Body $bulkData -ContentType "application/json" -Headers @{Authorization = "Bearer $token"}
    Write-Host "Bulk emails sent successfully" -ForegroundColor Green
    Write-Host "Bulk Job ID: $($bulkResponse.bulkJobId)" -ForegroundColor Cyan
} catch {
    Write-Host "Failed to send bulk emails: $($_.Exception.Message)" -ForegroundColor Red
}

# Test the history endpoint
Write-Host "5. Testing history endpoint..." -ForegroundColor Yellow

# Test 1: Get all history
Write-Host "  a) Getting all email history..." -ForegroundColor Yellow
try {
    $historyResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/history" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: History retrieved" -ForegroundColor Green
    Write-Host "Total records: $($historyResponse.meta.total)" -ForegroundColor Cyan
    Write-Host "Page: $($historyResponse.meta.page)/$($historyResponse.meta.totalPages)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Get history with filters
Write-Host "  b) Getting history with template filter..." -ForegroundColor Yellow
try {
    $filteredHistory = Invoke-RestMethod -Uri "$baseUrl/mailing/history?templateName=history-test-template" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Filtered history retrieved" -ForegroundColor Green
    Write-Host "Filtered records: $($filteredHistory.meta.total)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Get bulk email history
Write-Host "  c) Getting bulk email history..." -ForegroundColor Yellow
try {
    $bulkHistory = Invoke-RestMethod -Uri "$baseUrl/mailing/history?sendType=bulk" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Bulk history retrieved" -ForegroundColor Green
    Write-Host "Bulk records: $($bulkHistory.meta.total)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Get history with pagination
Write-Host "  d) Getting history with pagination..." -ForegroundColor Yellow
try {
    $paginatedHistory = Invoke-RestMethod -Uri "$baseUrl/mailing/history?page=1&limit=2" -Method GET -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Paginated history retrieved" -ForegroundColor Green
    Write-Host "Records on page: $($paginatedHistory.data.Count)" -ForegroundColor Cyan
    Write-Host "Limit: $($paginatedHistory.meta.limit)" -ForegroundColor Cyan
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "Test completed." -ForegroundColor Green