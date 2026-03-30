const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

async function createAdminUser() {
    try {
        await mongoose.connect('mongodb://localhost:27017/project_ruiji');
        
        // Check if user already exists
        const existingUser = await mongoose.connection.collection('users').findOne({ email: 'testadmin@test.com' });
        if (existingUser) {
            console.log('Admin user already exists');
            await mongoose.disconnect();
            return;
        }
        
        // Create new admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        const newUser = {
            name: 'Test Admin',
            email: 'testadmin@test.com',
            password: hashedPassword,
            role: 'ADMIN',
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        await mongoose.connection.collection('users').insertOne(newUser);
        
        console.log('Admin user created successfully!');
        console.log('Email: testadmin@test.com');
        console.log('Password: admin123');
        console.log('Role: ADMIN');
        
        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

createAdminUser();