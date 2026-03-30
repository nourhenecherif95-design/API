const mongoose = require('mongoose');

async function fixTemplates() {
  try {
    await mongoose.connect('mongodb://localhost:27017/project_ruiji');
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // Update all templates that don't have isActive field
    const result = await db.collection('emailtemplates').updateMany(
      { isActive: { $exists: false } },
      { $set: { isActive: true } }
    );
    
    console.log(`Updated ${result.modifiedCount} templates`);
    
    // Show all templates
    const templates = await db.collection('emailtemplates').find({}).toArray();
    console.log('\nAll templates:');
    templates.forEach(t => {
      console.log(`- ${t.name} (isActive: ${t.isActive})`);
    });
    
    await mongoose.disconnect();
    console.log('\nDone!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixTemplates();
