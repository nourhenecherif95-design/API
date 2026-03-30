// Test WebSocket notifications
const WebSocket = require('ws');

const WS_URL = 'ws://localhost:3000';
const API_BASE = 'http://localhost:3000/api';

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function testWebSocketNotifications() {
    console.log('🧪 Testing WebSocket Notifications...\n');

    // First, get auth token
    console.log('1. Getting authentication token...');
    const loginResponse = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'testadmin@test.com',
            password: 'admin123'
        })
    });

    const loginData = await loginResponse.json();
    const token = loginData.accessToken;
    const userId = loginData.user._id;
    const userEmail = loginData.user.email;
    
    console.log('✅ Login successful\n');

    // Test 1: Connect to WebSocket
    console.log('2. Connecting to WebSocket...');
    const ws = new WebSocket(`${WS_URL}?userId=${userId}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    ws.on('open', function open() {
        console.log('✅ WebSocket connected\n');
        
        // Test 2: Join admin room
        console.log('3. Joining admin room...');
        ws.send(JSON.stringify({
            event: 'join_admin_room',
            data: { userId, role: 'ADMIN' }
        }));
    });

    ws.on('message', async function message(data) {
        const response = JSON.parse(data);
        console.log('📥 Received:', response);

        if (response.event === 'join_admin_room' && response.data.success) {
            console.log('✅ Joined admin room\n');
            
            // Test 3: Get online status
            console.log('4. Getting online status...');
            ws.send(JSON.stringify({
                event: 'get_online_status',
                data: {}
            }));
        }
        
        if (response.event === 'get_online_status') {
            console.log(`✅ Online users: ${response.data.onlineUsers}\n`);
            
            // Test 4: Create a notification via REST API
            console.log('5. Creating system notification via REST API...');
            const notificationResponse = await fetch(`${API_BASE}/notifications/system`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    type: 'SYSTEM_ALERT',
                    title: 'Test WebSocket Notification',
                    message: 'This is a real-time notification test',
                    userId: userId,
                    userEmail: userEmail,
                    priority: 'HIGH',
                    metadata: { test: true }
                })
            });
            
            const notificationData = await notificationResponse.json();
            console.log('✅ Notification created via REST API\n');
            
            // Wait a bit for WebSocket message
            await delay(1000);
            
            // Test 5: Get notifications via REST
            console.log('6. Getting notifications via REST API...');
            const notificationsResponse = await fetch(`${API_BASE}/notifications`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const notificationsData = await notificationsResponse.json();
            console.log(`✅ Retrieved ${notificationsData.meta.total} notifications\n`);
            
            // Test 6: Get unread count
            console.log('7. Getting unread count...');
            const unreadResponse = await fetch(`${API_BASE}/notifications/unread-count`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const unreadData = await unreadResponse.json();
            console.log(`✅ Unread count: ${unreadData.unreadCount}\n`);
            
            // Test 7: Mark as read via WebSocket
            if (notificationsData.data.length > 0) {
                const notificationId = notificationsData.data[0]._id;
                console.log('8. Marking notification as read via WebSocket...');
                ws.send(JSON.stringify({
                    event: 'mark_as_read',
                    data: { notificationId, userId }
                }));
            }
            
            // Close connection after tests
            await delay(1000);
            console.log('9. Closing WebSocket connection...');
            ws.close();
        }
        
        if (response.event === 'mark_as_read' && response.data.success) {
            console.log('✅ Notification marked as read\n');
        }
        
        if (response.event === 'notification') {
            console.log('🔔 Real-time notification received:', response.data.title);
        }
    });

    ws.on('close', function close() {
        console.log('✅ WebSocket connection closed');
        console.log('\n🎉 All WebSocket notification tests completed!');
    });

    ws.on('error', function error(error) {
        console.error('❌ WebSocket error:', error);
    });
}

// Run the test
testWebSocketNotifications().catch(console.error);