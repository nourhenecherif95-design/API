// Check users in database
const { MongoClient } = require('mongodb');

async function checkUsers() {
    const uri = 'mongodb://localhost:27017/project_ruiji';
    const client = new MongoClient(uri);
    
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        
        const db = client.db('project_ruiji');
        const users = await db.collection('users').find({}).toArray();
        
        console.log(`Found ${users.length} users:`);
        users.forEach((user, index) => {
            console.log(`${index + 1}. Name: ${user.name}, Email: ${user.email}, Role: ${user.role}, ID: ${user._id}`);
        });
        
        if (users.length === 0) {
            console.log('No users found in database');
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

checkUsers();