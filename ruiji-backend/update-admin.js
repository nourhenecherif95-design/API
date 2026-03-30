const mongoose = require('mongoose');

async function updateAdminRole() {
  try {
    await mongoose.connect('mongodb://localhost:27017/project_ruiji');
    
    const result = await mongoose.connection.collection('users').updateOne(
      { email: 'newemail@company.com' },
      { $set: { role: 'ADMIN' } }
    );
    
    console.log('Update result:', result);
    console.log('User role updated to ADMIN successfully!');
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

updateAdminRole();
