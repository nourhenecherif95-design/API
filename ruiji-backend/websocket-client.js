// WebSocket Notifications Test Client
const WebSocket = require('ws');

class WebSocketTester {
    constructor() {
        this.ws = null;
        this.userId = '699d86c1e81ccb8faf15d863'; // Test user ID
    }

    async connect() {
        console.log('🔌 Connecting to WebSocket...');
        
        this.ws = new WebSocket(`ws://localhost:3000?userId=${this.userId}`);
        
        this.ws.on('open', () => {
            console.log('✅ Connected to WebSocket server');
            console.log(`User ID: ${this.userId}`);
            this.testConnection();
        });

        this.ws.on('message', (data) => {
            const message = JSON.parse(data);
            console.log('📥 Received:', JSON.stringify(message, null, 2));
            
            // Handle specific notification events
            if (message.event === 'notification') {
                console.log('🔔 NEW NOTIFICATION:', message.data.title);
            } else if (message.event === 'unread_count_update') {
                console.log('📊 Unread count:', message.data.count);
            }
        });

        this.ws.on('close', (code, reason) => {
            console.log('❌ Connection closed:', code, reason.toString());
        });

        this.ws.on('error', (error) => {
            console.error('❌ WebSocket error:', error);
        });
    }

    sendMessage(event, data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            const message = { event, data };
            this.ws.send(JSON.stringify(message));
            console.log('📤 Sent:', JSON.stringify(message));
        } else {
            console.log('❌ Not connected');
        }
    }

    // Test sequence
    async testConnection() {
        console.log('\n=== Testing WebSocket Features ===\n');
        
        // Test 1: Join admin room
        console.log('1. Joining admin room...');
        this.sendMessage('join_admin_room', { 
            userId: this.userId, 
            role: 'ADMIN' 
        });
        
        await this.delay(1000);
        
        // Test 2: Get online status
        console.log('2. Getting online status...');
        this.sendMessage('get_online_status', {});
        
        await this.delay(1000);
        
        // Test 3: Get unread count
        console.log('3. Getting unread count...');
        this.sendMessage('get_unread_count', { userId: this.userId });
        
        await this.delay(1000);
        
        // Test 4: Create a notification via REST API (separate call)
        console.log('4. Creating test notification via REST API...');
        await this.createTestNotification();
        
        await this.delay(2000);
        
        // Test 5: Get unread count again
        console.log('5. Getting unread count after notification...');
        this.sendMessage('get_unread_count', { userId: this.userId });
        
        await this.delay(1000);
        
        // Test 6: Leave admin room
        console.log('6. Leaving admin room...');
        this.sendMessage('leave_admin_room', { userId: this.userId });
        
        console.log('\n=== Test completed ===');
    }

    async createTestNotification() {
        try {
            // First get auth token
            const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: 'testadmin@test.com',
                    password: 'admin123'
                })
            });
            
            const loginData = await loginResponse.json();
            const token = loginData.accessToken;
            
            // Create notification
            const notificationResponse = await fetch('http://localhost:3000/api/notifications/system', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    type: 'SYSTEM_ALERT',
                    title: 'WebSocket Test Notification',
                    message: 'This is a real-time notification test',
                    userId: this.userId,
                    userEmail: 'testadmin@test.com',
                    priority: 'HIGH'
                })
            });
            
            const notificationData = await notificationResponse.json();
            console.log('✅ Notification created:', notificationData._id);
            
        } catch (error) {
            console.error('❌ Failed to create notification:', error);
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            console.log('🔌 Disconnected');
        }
    }
}

// Run the test
const tester = new WebSocketTester();

// Handle Ctrl+C
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    tester.disconnect();
    process.exit(0);
});

// Start testing
tester.connect();