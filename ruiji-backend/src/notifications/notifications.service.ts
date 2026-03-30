import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationDocument, NotificationType, NotificationPriority } from './schemas/notification.schema';

export interface CreateNotificationDto {
  type: NotificationType;
  title: string;
  message: string;
  userId: string;
  userEmail: string;
  priority?: NotificationPriority;
  metadata?: Record<string, any>;
  relatedEntityId?: string;
  actionUrl?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
  ) {}

  // ================================
  // CREATE NOTIFICATION
  // ================================
  async createNotification(dto: CreateNotificationDto) {
    const notification = new this.notificationModel({
      type: dto.type,
      title: dto.title,
      message: dto.message,
      userId: dto.userId,
      userEmail: dto.userEmail,
      priority: dto.priority || NotificationPriority.MEDIUM,
      metadata: dto.metadata,
      relatedEntityId: dto.relatedEntityId,
      actionUrl: dto.actionUrl,
    });

    const savedNotification = await notification.save();
    
    // Emit to WebSocket (this will be handled by the gateway)
    return savedNotification;
  }

  // ================================
  // GET USER NOTIFICATIONS
  // ================================
  async getUserNotifications(
    userId: string, 
    page: number = 1, 
    limit: number = 10,
    filters?: { 
      isRead?: boolean; 
      isArchived?: boolean; 
      type?: NotificationType;
      priority?: NotificationPriority;
    }
  ) {
    const skip = (page - 1) * limit;
    
    const query: any = { userId };
    
    if (filters?.isRead !== undefined) {
      query.isRead = filters.isRead;
    }
    
    if (filters?.isArchived !== undefined) {
      query.isArchived = filters.isArchived;
    }
    
    if (filters?.type) {
      query.type = filters.type;
    }
    
    if (filters?.priority) {
      query.priority = filters.priority;
    }
    
    const [notifications, total] = await Promise.all([
      this.notificationModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.notificationModel.countDocuments(query).exec(),
    ]);
    
    return {
      message: 'Notifications retrieved successfully',
      data: notifications,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ================================
  // MARK NOTIFICATION AS READ
  // ================================
  async markAsRead(notificationId: string, userId: string) {
    const notification = await this.notificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true },
      { new: true }
    ).exec();
    
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }
    
    return {
      message: 'Notification marked as read',
      notification,
    };
  }

  // ================================
  // MARK NOTIFICATION AS ARCHIVED
  // ================================
  async markAsArchived(notificationId: string, userId: string) {
    const notification = await this.notificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { isArchived: true },
      { new: true }
    ).exec();
    
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }
    
    return {
      message: 'Notification archived',
      notification,
    };
  }

  // ================================
  // DELETE NOTIFICATION
  // ================================
  async deleteNotification(notificationId: string, userId: string) {
    const result = await this.notificationModel.deleteOne({
      _id: notificationId,
      userId,
    }).exec();
    
    if (result.deletedCount === 0) {
      throw new NotFoundException('Notification not found');
    }
    
    return {
      message: 'Notification deleted successfully',
    };
  }

  // ================================
  // GET UNREAD COUNT
  // ================================
  async getUnreadCount(userId: string) {
    const count = await this.notificationModel.countDocuments({
      userId,
      isRead: false,
      isArchived: false,
    }).exec();
    
    return {
      message: 'Unread count retrieved',
      unreadCount: count,
    };
  }

  // ================================
  // MARK ALL AS READ
  // ================================
  async markAllAsRead(userId: string) {
    const result = await this.notificationModel.updateMany(
      { userId, isRead: false },
      { isRead: true }
    ).exec();
    
    return {
      message: 'All notifications marked as read',
      modifiedCount: result.modifiedCount,
    };
  }
}