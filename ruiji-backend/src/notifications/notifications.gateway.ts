import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationsService } from './notifications.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*', // Configure appropriately for production
    credentials: true,
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);
  private userSockets = new Map<string, string>(); // userId -> socketId

  constructor(private readonly notificationsService: NotificationsService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    
    if (userId) {
      this.userSockets.set(userId, client.id);
      this.logger.log(`User ${userId} connected with socket ${client.id}`);
      client.join(`user_${userId}`);
    } else {
      this.logger.warn(`Connection without userId from socket ${client.id}`);
    }
  }

  handleDisconnect(client: Socket) {
    // Remove user from map
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId);
        this.logger.log(`User ${userId} disconnected`);
        break;
      }
    }
  }

  // ================================
  // SEND NOTIFICATION TO USER
  // ================================
  sendNotificationToUser(userId: string, notification: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(`user_${userId}`).emit('notification', notification);
      this.logger.log(`Notification sent to user ${userId}`);
    } else {
      this.logger.warn(`User ${userId} not connected, notification queued`);
    }
  }

  // ================================
  // SEND NOTIFICATION TO ALL ADMINS
  // ================================
  sendNotificationToAdmins(notification: any) {
    this.server.to('admins').emit('admin_notification', notification);
    this.logger.log('Admin notification sent');
  }

  // ================================
  // JOIN ADMIN ROOM
  // ================================
  @SubscribeMessage('join_admin_room')
  handleJoinAdminRoom(@ConnectedSocket() client: Socket, payload: { userId: string; role: string }) {
    if (payload.role === 'ADMIN') {
      client.join('admins');
      this.logger.log(`User ${payload.userId} joined admin room`);
      return { success: true, message: 'Joined admin room' };
    }
    return { success: false, message: 'Unauthorized' };
  }

  // ================================
  // LEAVE ADMIN ROOM
  // ================================
  @SubscribeMessage('leave_admin_room')
  handleLeaveAdminRoom(@ConnectedSocket() client: Socket, payload: { userId: string }) {
    client.leave('admins');
    this.logger.log(`User ${payload.userId} left admin room`);
    return { success: true, message: 'Left admin room' };
  }

  // ================================
  // GET ONLINE STATUS
  // ================================
  @SubscribeMessage('get_online_status')
  handleGetOnlineStatus() {
    return {
      success: true,
      onlineUsers: this.userSockets.size,
      users: Array.from(this.userSockets.keys()),
    };
  }

  // ================================
  // MARK NOTIFICATION AS READ
  // ================================
  @SubscribeMessage('mark_as_read')
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket, 
    payload: { notificationId: string; userId: string }
  ) {
    try {
      const result = await this.notificationsService.markAsRead(
        payload.notificationId,
        payload.userId
      );
      return { success: true, ...result };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // ================================
  // GET UNREAD COUNT
  // ================================
  @SubscribeMessage('get_unread_count')
  async handleGetUnreadCount(
    @ConnectedSocket() client: Socket, 
    payload: { userId: string }
  ) {
    try {
      const result = await this.notificationsService.getUnreadCount(payload.userId);
      client.emit('unread_count_update', { count: result.unreadCount });
      return { success: true, ...result };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}