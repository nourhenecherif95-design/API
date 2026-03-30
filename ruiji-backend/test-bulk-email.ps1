# Test script for bulk email API endpoint
# This script tests the fix for the unauthorized error

$baseUrl = "http://localhost:3000/api"

Write-Host "Testing bulk email API endpoint fix..." -ForegroundColor Green

# Step 1: Login with the new admin user
Write-Host "1. Logging in with new admin user..." -ForegroundColor Yellow
$loginData = @{
    email = "testadmin@test.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $token = $loginResponse.accessToken
    Write-Host "Login successful with admin user. Token received." -ForegroundColor Green
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 2: Create a test email template
Write-Host "3. Creating test email template..." -ForegroundColor Yellow
$templateData = @{
    name = "test-bulk-template"
    subject = "Hello {{userName}} from {{companyName}}"
    body = "Dear {{userName}},<br><br>Welcome to {{companyName}}!<br><br>Best regards,<br>The Team"
    isActive = $true
} | ConvertTo-Json

try {
    $templateResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/templates" -Method POST -Body $templateData -ContentType "application/json" -Headers @{Authorization = "Bearer $token"}
    Write-Host "Template created successfully" -ForegroundColor Green
} catch {
    Write-Host "Template creation failed (might already exist): $($_.Exception.Message)" -ForegroundColor Yellow
}

# Step 4: Test bulk email endpoint
Write-Host "4. Testing bulk email endpoint..." -ForegroundColor Yellow
$bulkData = @{
    templateName = "test-bulk-template"
    recipients = @(
        @{
            email = "user1@test.com"
            variables = @{
                userName = "John"
            }
        },
        @{
            email = "user2@test.com"
            variables = @{
                userName = "Jane"
            }
        }
    )
    commonVariables = @{
        companyName = "Ruiji"
    }
} | ConvertTo-Json -Depth 3

try {
    $bulkResponse = Invoke-RestMethod -Uri "$baseUrl/mailing/send/bulk" -Method POST -Body $bulkData -ContentType "application/json" -Headers @{Authorization = "Bearer $token"}
    Write-Host "SUCCESS: Bulk email endpoint is working!" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Cyan
    $bulkResponse | ConvertTo-Json -Depth 3
} catch {
    Write-Host "FAILED: Bulk email endpoint still has issues" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $responseStream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($responseStream)
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response body: $responseBody" -ForegroundColor Red
    }
}

Write-Host "Test completed." -ForegroundColor Green