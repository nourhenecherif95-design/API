const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

async function updateAdminPassword() {
    try {
        console.log('📡 Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/project_ruiji');
        console.log('✅ Connected to MongoDB');
        
        // Find admin@company.com
        console.log('🔍 Finding admin@company.com...');
        const user = await mongoose.connection.collection('users').findOne({ 
            email: 'admin@company.com' 
        });
        
        if (!user) {
            console.log('❌ User admin@company.com not found!');
            await mongoose.disconnect();
            return;
        }
        
        console.log('ℹ️  Found user:', user.name);
        console.log('ℹ️  Current role:', user.role);
        
        // Update password to password123
        console.log('🔐 Updating password to "password123"...');
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        await mongoose.connection.collection('users').updateOne(
            { email: 'admin@company.com' },
            { $set: { password: hashedPassword } }
        );
        
        console.log('\n✅ SUCCESS! Password updated!\n');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📧 Email:     admin@company.com');
        console.log('🔑 Password:  password123');
        console.log('👤 Role:      ADMIN');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('🚀 You can now login with these credentials!\n');
        
        await mongoose.disconnect();
        console.log('📡 Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error);
        process.exit(1);
    }
}

updateAdminPassword();
