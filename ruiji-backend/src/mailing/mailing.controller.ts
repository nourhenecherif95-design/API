import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { MailingService } from './mailing.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { SendEmailDto } from './dto/send-email.dto';
import { SendBulkEmailDto } from './dto/send-bulk-email.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Mailing')
@Controller('mailing')
export class MailingController {
  constructor(private readonly mailingService: MailingService) {}

  // ===============================
  // CREATE TEMPLATE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('templates')
  @ApiOperation({ summary: 'Create email template (Admin only)' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 409, description: 'Template name already exists' })
  async createTemplate(@Body() dto: CreateTemplateDto) {
    return this.mailingService.createTemplate(dto);
  }

  // ===============================
  // GET ALL TEMPLATES
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('templates')
  @ApiOperation({ summary: 'Get all email templates' })
  @ApiResponse({ status: 200, description: 'Templates retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllTemplates() {
    return this.mailingService.getAllTemplates();
  }

  // ===============================
  // GET TEMPLATE BY ID
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('templates/:id')
  @ApiOperation({ summary: 'Get template by ID' })
  @ApiResponse({ status: 200, description: 'Template retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async getTemplateById(@Param('id') id: string) {
    return this.mailingService.getTemplateById(id);
  }

  // ===============================
  // GET TEMPLATE BY NAME
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('templates/name/:name')
  @ApiOperation({ summary: 'Get template by name' })
  @ApiResponse({ status: 200, description: 'Template retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async getTemplateByName(@Param('name') name: string) {
    return this.mailingService.getTemplateByName(name);
  }

  // ===============================
  // UPDATE TEMPLATE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Put('templates/:id')
  @ApiOperation({ summary: 'Update email template (Admin only)' })
  @ApiResponse({ status: 200, description: 'Template updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async updateTemplate(@Param('id') id: string, @Body() dto: UpdateTemplateDto) {
    return this.mailingService.updateTemplate(id, dto);
  }

  // ===============================
  // DELETE TEMPLATE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Delete('templates/:id')
  @ApiOperation({ summary: 'Delete email template (Admin only)' })
  @ApiResponse({ status: 200, description: 'Template deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async deleteTemplate(@Param('id') id: string) {
    return this.mailingService.deleteTemplate(id);
  }

  // ===============================
  // SEND EMAIL
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('send')
  @ApiOperation({ summary: 'Send email using template (Admin only)' })
  @ApiResponse({ status: 200, description: 'Email prepared successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async sendEmail(
    @Body() dto: SendEmailDto,
    @Req() req: any
  ) {
    const userId = req.user.sub;
    const userEmail = req.user.email;
    return this.mailingService.sendEmail(dto, userId, userEmail);
  }

  // ===============================
  // SEND BULK EMAILS
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('send/bulk')
  @ApiOperation({ summary: 'Send bulk emails using template (Admin only)' })
  @ApiResponse({ status: 200, description: 'Bulk emails processed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async sendBulkEmail(
    @Body() dto: SendBulkEmailDto,
    @Req() req: any
  ) {
    const userId = req.user.sub;
    const userEmail = req.user.email;
    return this.mailingService.sendBulkEmail(dto, userId, userEmail);
  }

  // ===============================
  // GET EMAIL STATISTICS
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Get('stats')
  @ApiOperation({ summary: 'Get email sending statistics (Admin only)' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async getEmailStatistics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('templateName') templateName?: string,
    @Query('sentBy') sentBy?: string,
  ) {
    const filters: any = {};
    
    if (startDate) filters.startDate = new Date(startDate);
    if (endDate) filters.endDate = new Date(endDate);
    if (templateName) filters.templateName = templateName;
    if (sentBy) filters.sentBy = sentBy;
    
    return this.mailingService.getEmailStatistics(filters);
  }

  // ===============================
  // GET EMAIL HISTORY
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Get('history')
  @ApiOperation({ summary: 'Get email sending history (Admin only)' })
  @ApiResponse({ status: 200, description: 'History retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async getEmailHistory(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('templateName') templateName?: string,
    @Query('recipientEmail') recipientEmail?: string,
    @Query('sentBy') sentBy?: string,
    @Query('sendType') sendType?: 'single' | 'bulk',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const filters: any = {};
    
    if (templateName) filters.templateName = templateName;
    if (recipientEmail) filters.recipientEmail = recipientEmail;
    if (sentBy) filters.sentBy = sentBy;
    if (sendType) filters.sendType = sendType;
    if (startDate) filters.startDate = new Date(startDate);
    if (endDate) filters.endDate = new Date(endDate);
    
    return this.mailingService.getEmailHistory(page, limit, filters);
  }
}
