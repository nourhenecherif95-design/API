const mongoose = require('mongoose');

async function checkTemplates() {
    try {
        console.log('📡 Connecting to MongoDB...');
        await mongoose.connect('mongodb://localhost:27017/project_ruiji');
        console.log('✅ Connected to MongoDB\n');
        
        const templates = await mongoose.connection.collection('email_templates').find({}).toArray();
        
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`📧 Templates in Database: ${templates.length}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        
        if (templates.length === 0) {
            console.log('❌ No templates found!\n');
            console.log('💡 Create a template using: node create-sample-template.js\n');
        } else {
            templates.forEach((t, i) => {
                console.log(`${i + 1}. Name: "${t.name}"`);
                console.log(`   ID: ${t._id}`);
                console.log(`   Subject: ${t.subject || 'N/A'}`);
                console.log(`   Variables: ${t.variables ? t.variables.join(', ') : 'None'}`);
                console.log('');
            });
        }
        
        await mongoose.disconnect();
        console.log('📡 Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkTemplates();
