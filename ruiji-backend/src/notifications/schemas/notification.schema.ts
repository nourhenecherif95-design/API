import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type NotificationDocument = Notification & Document;

export enum NotificationType {
  EMAIL_SENT = 'EMAIL_SENT',
  BULK_EMAIL_COMPLETED = 'BULK_EMAIL_COMPLETED',
  USER_CREATED = 'USER_CREATED',
  USER_ROLE_CHANGED = 'USER_ROLE_CHANGED',
  TEMPLATE_CREATED = 'TEMPLATE_CREATED',
  SYSTEM_ALERT = 'SYSTEM_ALERT',
  DEVICE_OFFLINE = 'DEVICE_OFFLINE',
  HIGH_LATENCY = 'HIGH_LATENCY',
}

export enum NotificationPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

@Schema({ timestamps: true })
export class Notification {
  @Prop({ required: true, enum: Object.values(NotificationType) })
  type: NotificationType;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ required: true })
  userId: string; // Recipient user ID

  @Prop({ required: true })
  userEmail: string; // Recipient email

  @Prop({ default: false })
  isRead: boolean;

  @Prop({ default: false })
  isArchived: boolean;

  @Prop({ enum: Object.values(NotificationPriority), default: NotificationPriority.MEDIUM })
  priority: NotificationPriority;

  @Prop({ type: Object })
  metadata?: Record<string, any>; // Additional data

  @Prop()
  relatedEntityId?: string; // ID of related entity (template, user, etc.)

  @Prop()
  actionUrl?: string; // URL to take action on notification
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);