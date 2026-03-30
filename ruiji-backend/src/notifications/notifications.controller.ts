import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { NotificationType, NotificationPriority } from './schemas/notification.schema';
import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';

export class MarkAsReadDto {
  @IsString()
  notificationId: string;
}

export class CreateNotificationDto {
  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  title: string;

  @IsString()
  message: string;

  @IsString()
  userId: string;

  @IsString()
  userEmail: string;

  @IsOptional()
  @IsEnum(NotificationPriority)
  priority?: NotificationPriority;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsString()
  relatedEntityId?: string;

  @IsOptional()
  @IsString()
  actionUrl?: string;
}

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  // ===============================
  // GET USER NOTIFICATIONS
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Get user notifications' })
  @ApiResponse({ status: 200, description: 'Notifications retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserNotifications(
    @Req() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('isRead') isRead?: boolean,
    @Query('isArchived') isArchived?: boolean,
    @Query('type') type?: NotificationType,
    @Query('priority') priority?: NotificationPriority,
  ) {
    const userId = req.user.sub;
    const filters: any = {};
    
    if (isRead !== undefined) filters.isRead = isRead;
    if (isArchived !== undefined) filters.isArchived = isArchived;
    if (type) filters.type = type;
    if (priority) filters.priority = priority;
    
    return this.notificationsService.getUserNotifications(userId, page, limit, filters);
  }

  // ===============================
  // GET UNREAD COUNT
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notifications count' })
  @ApiResponse({ status: 200, description: 'Unread count retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUnreadCount(@Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.getUnreadCount(userId);
  }

  // ===============================
  // MARK NOTIFICATION AS READ
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async markAsRead(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.markAsRead(id, userId);
  }

  // ===============================
  // MARK NOTIFICATION AS ARCHIVED
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Patch(':id/archive')
  @ApiOperation({ summary: 'Archive notification' })
  @ApiResponse({ status: 200, description: 'Notification archived' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async markAsArchived(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.markAsArchived(id, userId);
  }

  // ===============================
  // MARK ALL AS READ
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Post('mark-all-read')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async markAllAsRead(@Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.markAllAsRead(userId);
  }

  // ===============================
  // DELETE NOTIFICATION
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Delete notification' })
  @ApiResponse({ status: 200, description: 'Notification deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async deleteNotification(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.deleteNotification(id, userId);
  }

  // ===============================
  // ADMIN: CREATE SYSTEM NOTIFICATION
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('system')
  @ApiOperation({ summary: 'Create system notification (Admin only)' })
  @ApiResponse({ status: 201, description: 'System notification created' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async createSystemNotification(@Body() dto: CreateNotificationDto) {
    return this.notificationsService.createNotification(dto);
  }
}