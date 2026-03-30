const mongoose = require('mongoose');

async function createSampleTemplate() {
    try {
        console.log('📡 Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/project_ruiji');
        console.log('✅ Connected to MongoDB');
        
        // Check if template already exists
        const existingTemplate = await mongoose.connection.collection('email_templates').findOne({ 
            name: 'Welcome Email' 
        });
        
        if (existingTemplate) {
            console.log('⚠️  Template "Welcome Email" already exists!');
            console.log('ℹ️  ID:', existingTemplate._id);
            await mongoose.disconnect();
            return;
        }
        
        // Create sample template
        console.log('📝 Creating sample template...');
        
        const newTemplate = {
            name: 'Welcome Email',
            subject: 'Welcome to Ruiji!',
            body: `Hello {userName},

Welcome to Ruiji platform! We're excited to have you on board.

Our platform provides comprehensive network monitoring and management solutions.

Best regards,
The Ruiji Team`,
            variables: ['userName', 'platform'],
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        const result = await mongoose.connection.collection('email_templates').insertOne(newTemplate);
        
        console.log('\n✅ SUCCESS! Template created!\n');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📧 Template Name: Welcome Email');
        console.log('📋 Template ID:', result.insertedId);
        console.log('📝 Subject: Welcome to Ruiji!');
        console.log('🔧 Variables: userName, platform');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('🚀 You can now use this template for bulk email sending!\n');
        
        await mongoose.disconnect();
        console.log('📡 Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error creating template:', error.message);
        console.error(error);
        process.exit(1);
    }
}

createSampleTemplate();
