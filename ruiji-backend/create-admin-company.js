const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

async function createAdminUser() {
    try {
        // Connect to MongoDB
        console.log('📡 Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/project_ruiji');
        console.log('✅ Connected to MongoDB');
        
        // Check if admin@company.com already exists
        console.log('🔍 Checking if admin@company.com exists...');
        const existingUser = await mongoose.connection.collection('users').findOne({ 
            email: 'admin@company.com' 
        });
        
        if (existingUser) {
            console.log('⚠️  User admin@company.com already exists!');
            console.log('ℹ️  Email:', existingUser.email);
            console.log('ℹ️  Name:', existingUser.name);
            console.log('ℹ️  Role:', existingUser.role);
            await mongoose.disconnect();
            return;
        }
        
        // Create admin user with password123
        console.log('🔐 Creating admin user...');
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        const newUser = {
            name: 'Admin User',
            email: 'admin@company.com',
            password: hashedPassword,
            role: 'ADMIN',
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        await mongoose.connection.collection('users').insertOne(newUser);
        
        console.log('\n✅ SUCCESS! Admin user created!\n');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📧 Email:     admin@company.com');
        console.log('🔑 Password:  password123');
        console.log('👤 Role:      ADMIN');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('🚀 You can now login with these credentials!\n');
        
        await mongoose.disconnect();
        console.log('📡 Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error creating admin user:', error.message);
        console.error(error);
        process.exit(1);
    }
}

createAdminUser();
