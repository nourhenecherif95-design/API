# PowerShell WebSocket Test for Notifications
# Note: Requires .NET 5+ or PowerShell 7+

Add-Type -AssemblyName System.Net.WebSockets
Add-Type -AssemblyName System.Text

class WebSocketClient {
    [System.Net.WebSockets.ClientWebSocket] $WebSocket
    [string] $Uri
    [string] $UserId
    [System.Text.UTF8Encoding] $Encoding
    
    WebSocketClient([string]$userId) {
        $this.WebSocket = New-Object System.Net.WebSockets.ClientWebSocket
        $this.Uri = "ws://localhost:3000?userId=$userId"
        $this.UserId = $userId
        $this.Encoding = New-Object System.Text.UTF8Encoding
    }
    
    [void] Connect() {
        Write-Host "🔌 Connecting to $($this.Uri)" -ForegroundColor Yellow
        $task = $this.WebSocket.ConnectAsync([System.Uri]$this.Uri, [System.Threading.CancellationToken]::None)
        $task.Wait()
        Write-Host "✅ Connected successfully" -ForegroundColor Green
        $this.TestFeatures()
    }
    
    [void] TestFeatures() {
        Write-Host "`n=== WebSocket Notification Tests ===" -ForegroundColor Cyan
        
        # Test 1: Join admin room
        Write-Host "`n1. Joining admin room..." -ForegroundColor Yellow
        $this.SendMessage("join_admin_room", @{ userId = $this.UserId; role = "ADMIN" })
        Start-Sleep -Seconds 1
        
        # Test 2: Get online status
        Write-Host "2. Getting online status..." -ForegroundColor Yellow
        $this.SendMessage("get_online_status", @{})
        Start-Sleep -Seconds 1
        
        # Test 3: Get unread count
        Write-Host "3. Getting unread count..." -ForegroundColor Yellow
        $this.SendMessage("get_unread_count", @{ userId = $this.UserId })
        Start-Sleep -Seconds 1
        
        # Keep listening for messages
        Write-Host "`n👂 Listening for real-time notifications..." -ForegroundColor Cyan
        Write-Host "Press Ctrl+C to stop" -ForegroundColor Gray
        $this.ListenForMessages()
    }
    
    [void] SendMessage([string]$event, [hashtable]$data) {
        $message = @{
            event = $event
            data = $data
        }
        $json = $message | ConvertTo-Json -Compress
        $buffer = $this.Encoding.GetBytes($json)
        $segment = New-Object System.ArraySegment[Byte] -ArgumentList @(,$buffer)
        
        $task = $this.WebSocket.SendAsync($segment, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, [System.Threading.CancellationToken]::None)
        $task.Wait()
        Write-Host "📤 Sent: $json" -ForegroundColor DarkGray
    }
    
    [void] ListenForMessages() {
        $buffer = New-Object byte[] 1024
        $segment = New-Object System.ArraySegment[Byte] -ArgumentList @(,$buffer)
        
        while ($this.WebSocket.State -eq [System.Net.WebSockets.WebSocketState]::Open) {
            try {
                $result = $this.WebSocket.ReceiveAsync($segment, [System.Threading.CancellationToken]::None).Result
                
                if ($result.MessageType -eq [System.Net.WebSockets.WebSocketMessageType]::Close) {
                    break
                }
                
                $message = $this.Encoding.GetString($buffer, 0, $result.Count)
                $data = $message | ConvertFrom-Json
                
                Write-Host "📥 Received: $message" -ForegroundColor Green
                
                # Handle specific events
                if ($data.event -eq "notification") {
                    Write-Host "🔔 NEW NOTIFICATION: $($data.data.title)" -ForegroundColor Magenta
                } elseif ($data.event -eq "unread_count_update") {
                    Write-Host "📊 Unread count updated: $($data.data.count)" -ForegroundColor Blue
                }
                
            } catch {
                Write-Host "❌ Error receiving message: $($_.Exception.Message)" -ForegroundColor Red
                break
            }
        }
    }
    
    [void] Disconnect() {
        if ($this.WebSocket.State -eq [System.Net.WebSockets.WebSocketState]::Open) {
            $task = $this.WebSocket.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "Client closing", [System.Threading.CancellationToken]::None)
            $task.Wait()
        }
        Write-Host "🔌 Disconnected" -ForegroundColor Yellow
    }
}

# Main execution
try {
    Write-Host "🚀 Starting WebSocket Notifications Test" -ForegroundColor Green
    Write-Host "User ID: 699d86c1e81ccb8faf15d863" -ForegroundColor Cyan
    
    $client = [WebSocketClient]::new("699d86c1e81ccb8faf15d863")
    $client.Connect()
    
    # Keep running until Ctrl+C
    while ($true) {
        Start-Sleep -Seconds 1
    }
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
} finally {
    if ($client) {
        $client.Disconnect()
    }
}