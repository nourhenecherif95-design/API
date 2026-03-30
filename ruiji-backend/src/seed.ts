import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const userModel = app.get('UserModel');
  
  try {
    // Check if admin already exists
    const adminExists = await userModel.findOne({ email: 'admin@ruiji.com' }).exec();
    
    if (!adminExists) {
      console.log('🌱 Seeding database with default users...');
      
      // Create ADMIN user
      const hashedAdminPassword = await bcrypt.hash('admin123', 10);
      const admin = new userModel({
        name: 'Admin User',
        email: 'admin@ruiji.com',
        password: hashedAdminPassword,
        role: 'ADMIN',
      });
      await admin.save();
      console.log('✅ Created ADMIN user: admin@ruiji.com / admin123');
      
      // Create MANAGER user
      const hashedManagerPassword = await bcrypt.hash('manager123', 10);
      const manager = new userModel({
        name: 'Manager User',
        email: 'manager@ruiji.com',
        password: hashedManagerPassword,
        role: 'MANAGER',
      });
      await manager.save();
      console.log('✅ Created MANAGER user: manager@ruiji.com / manager123');
      
      console.log('🎉 Database seeding completed!');
    } else {
      console.log('✓ Default users already exist. Skipping seed.');
    }
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await app.close();
    process.exit(0);
  }
}

bootstrap();
