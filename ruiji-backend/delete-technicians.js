const mongoose = require('mongoose');

async function deleteTechnicians() {
  try {
    await mongoose.connect('mongodb://localhost:27017/project_ruiji');
    
    const result = await mongoose.connection.collection('users').deleteMany(
      { role: 'TECHNICIAN' }
    );
    
    console.log('Deleted', result.deletedCount, 'TECHNICIAN users');
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

deleteTechnicians();
