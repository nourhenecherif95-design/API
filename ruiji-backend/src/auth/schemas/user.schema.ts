import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
 
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  // Role-based access control
  @Prop({ 
    type: String, 
    enum: Object.values(UserRole),
    default: UserRole.MANAGER 
  })
  role: UserRole;

  // Store hashed refresh token
  @Prop()
  refreshToken?: string;

  // Password reset fields
  @Prop()
  resetPasswordToken?: string;

  @Prop()
  resetPasswordExpires?: Date;

  // Email verification (optional)
  @Prop({ default: false })
  isEmailVerified?: boolean;

  @Prop()
  emailVerificationToken?: string;

  // User preferences for notifications
  @Prop({ type: Object, default: {} })
  preferences?: {
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    pushNotifications?: boolean;
    alertOnDeviceOffline?: boolean;
    alertOnHighLatency?: boolean;
    weeklyReports?: boolean;
  };
}

export const UserSchema = SchemaFactory.createForClass(User);
