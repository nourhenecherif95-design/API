# Automatic WebSocket Testing Setup
Write-Host "🚀 Starting WebSocket Notifications Test Setup..." -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Cyan

# Get the current directory
$currentPath = Get-Location
$filePath = Join-Path $currentPath "websocket-test.html"

Write-Host "`n📁 Looking for test file..." -ForegroundColor Yellow
Write-Host "Path: $filePath" -ForegroundColor Gray

# Check if file exists
if (Test-Path $filePath) {
    Write-Host "✅ Found websocket-test.html" -ForegroundColor Green
    
    Write-Host "`n🌐 Opening WebSocket test interface in your browser..." -ForegroundColor Yellow
    
    try {
        # Open in default browser
        start $filePath
        Write-Host "✅ Browser opened successfully!" -ForegroundColor Green
        
        Write-Host "`n📋 NEXT STEPS:" -ForegroundColor Cyan
        Write-Host "1. Look for the browser window that just opened" -ForegroundColor White
        Write-Host "2. You'll see a WebSocket testing interface" -ForegroundColor White
        Write-Host "3. Click the 'Connect' button" -ForegroundColor White
        Write-Host "4. The system will connect to ws://localhost:3000" -ForegroundColor White
        Write-Host "5. You'll see 'Connected' message when successful" -ForegroundColor White
        
        Write-Host "`n🧪 TESTING INSTRUCTIONS:" -ForegroundColor Cyan
        Write-Host "1. After connecting, try clicking:" -ForegroundColor White
        Write-Host "   - 'Join Admin Room'" -ForegroundColor Gray
        Write-Host "   - 'Get Online Status'" -ForegroundColor Gray
        Write-Host "   - 'Get Unread Count'" -ForegroundColor Gray
        
        Write-Host "`n🔔 REAL-TIME TEST:" -ForegroundColor Cyan
        Write-Host "1. Keep the browser window open" -ForegroundColor White
        Write-Host "2. Go to Postman" -ForegroundColor White
        Write-Host "3. Create a notification using:" -ForegroundColor White
        Write-Host "   POST http://localhost:3000/api/notifications/system" -ForegroundColor Gray
        Write-Host "4. Watch the notification appear INSTANTLY in your browser!" -ForegroundColor Green
        
        Write-Host "`n🎯 SUCCESS INDICATORS:" -ForegroundColor Green
        Write-Host "✅ WebSocket connection shows 'Connected'" -ForegroundColor White
        Write-Host "✅ Buttons respond when clicked" -ForegroundColor White
        Write-Host "✅ Real-time notifications appear immediately" -ForegroundColor White
        Write-Host "✅ Message log shows incoming notifications" -ForegroundColor White
        
    } catch {
        Write-Host "❌ Error opening browser: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "💡 Try manually:" -ForegroundColor Yellow
        Write-Host "   1. Open File Explorer" -ForegroundColor White
        Write-Host "   2. Navigate to: $currentPath" -ForegroundColor White
        Write-Host "   3. Double-click websocket-test.html" -ForegroundColor White
    }
} else {
    Write-Host "❌ websocket-test.html not found in current directory" -ForegroundColor Red
    Write-Host "💡 Make sure you're in the correct folder:" -ForegroundColor Yellow
    Write-Host "   Current path: $currentPath" -ForegroundColor White
    Write-Host "   File should be at: $filePath" -ForegroundColor White
}

Write-Host "`n=============================================" -ForegroundColor Cyan
Write-Host "🔧 Need help? Check that:" -ForegroundColor Yellow
Write-Host "• Backend server is running (npm run start:dev)" -ForegroundColor White
Write-Host "• You're using the correct User ID" -ForegroundColor White
Write-Host "• Your browser supports WebSocket" -ForegroundColor White
Write-Host "=============================================" -ForegroundColor Cyan