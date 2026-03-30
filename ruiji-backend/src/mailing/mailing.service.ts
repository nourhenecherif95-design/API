import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EmailTemplate, EmailTemplateDocument } from './schemas/email-template.schema';
import { EmailHistory, EmailHistoryDocument } from './schemas/email-history.schema';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { SendEmailDto } from './dto/send-email.dto';
import { SendBulkEmailDto } from './dto/send-bulk-email.dto';
import { Resend } from 'resend';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailingService {
  private resend: Resend | null = null;

  constructor(
    @InjectModel(EmailTemplate.name) private emailTemplateModel: Model<EmailTemplateDocument>,
    @InjectModel(EmailHistory.name) private emailHistoryModel: Model<EmailHistoryDocument>,
    private configService: ConfigService,
  ) {
    // Initialize Resend if API key is available
    const resendApiKey = this.configService.get<string>('RESEND_API_KEY');
    if (resendApiKey && resendApiKey !== 're_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
      this.resend = new Resend(resendApiKey);
    }
  }

  // ================================
  // CREATE TEMPLATE
  // ================================
  async createTemplate(dto: CreateTemplateDto) {
    const existingTemplate = await this.emailTemplateModel.findOne({ name: dto.name }).exec();
    if (existingTemplate) {
      throw new ConflictException(`Template with name '${dto.name}' already exists`);
    }

    const newTemplate = new this.emailTemplateModel(dto);
    await newTemplate.save();

    return {
      message: 'Email template created successfully',
      template: newTemplate,
    };
  }

  // ================================
  // GET ALL TEMPLATES
  // ================================
  async getAllTemplates() {
    const templates = await this.emailTemplateModel.find().sort({ createdAt: -1 }).exec();
    return {
      message: 'Templates retrieved successfully',
      templates,
    };
  }

  // ================================
  // GET TEMPLATE BY ID
  // ================================
  async getTemplateById(id: string) {
    const template = await this.emailTemplateModel.findById(id).exec();
    if (!template) {
      throw new NotFoundException('Template not found');
    }
    return {
      message: 'Template retrieved successfully',
      template,
    };
  }

  // ================================
  // GET TEMPLATE BY NAME
  // ================================
  async getTemplateByName(name: string) {
    const template = await this.emailTemplateModel.findOne({ name }).exec();
    if (!template) {
      throw new NotFoundException(`Template '${name}' not found`);
    }
    return {
      message: 'Template retrieved successfully',
      template,
    };
  }

  // ================================
  // UPDATE TEMPLATE
  // ================================
  async updateTemplate(id: string, dto: UpdateTemplateDto) {
    const template = await this.emailTemplateModel.findById(id).exec();
    if (!template) {
      throw new NotFoundException('Template not found');
    }

    const updatedTemplate = await this.emailTemplateModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();

    return {
      message: 'Template updated successfully',
      template: updatedTemplate,
    };
  }

  // ================================
  // DELETE TEMPLATE
  // ================================
  async deleteTemplate(id: string) {
    const template = await this.emailTemplateModel.findById(id).exec();
    if (!template) {
      throw new NotFoundException('Template not found');
    }

    await this.emailTemplateModel.findByIdAndDelete(id).exec();

    return {
      message: 'Template deleted successfully',
    };
  }

  // ================================
  // SEND EMAIL (with Resend integration)
  // ================================
  async sendEmail(dto: SendEmailDto, userId: string, userEmail: string) {
    const template = await this.emailTemplateModel.findOne({ 
      name: dto.templateName,
      isActive: true 
    }).exec();
    
    if (!template) {
      throw new NotFoundException(`Active template '${dto.templateName}' not found`);
    }

    // Replace variables in template
    let subject = template.subject;
    let body = template.body;

    if (dto.variables) {
      for (const [key, value] of Object.entries(dto.variables)) {
        const regex = new RegExp(`{{${key}}}`, 'g');
        subject = subject.replace(regex, value);
        body = body.replace(regex, value);
      }
    }

    let emailSent = false;
    let errorMessage = '';

    // Send actual email via Resend if configured
    if (this.resend) {
      try {
        const fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'netWatch <noreply@tarek-dhokkar.dev>';
        const result = await this.resend.emails.send({
          from: fromEmail,
          to: dto.to,
          subject: subject,
          html: body,
        });
        
        if (result.error) {
          errorMessage = result.error.message;
          console.error('Resend error:', result.error);
        } else {
          emailSent = true;
          console.log('Email sent successfully via Resend:', result.data);
        }
      } catch (error) {
        errorMessage = error.message;
        console.error('Failed to send email via Resend:', error);
      }
    } else {
      console.log('Resend not configured - email not sent. Set RESEND_API_KEY in .env');
      errorMessage = 'Email service not configured';
    }

    // Save to history
    const historyEntry = new this.emailHistoryModel({
      templateName: template.name,
      recipientEmail: dto.to,
      subject,
      body,
      sentBy: userId,
      sentByEmail: userEmail,
      success: emailSent,
      errorMessage: errorMessage || undefined,
      variables: dto.variables,
      sendType: 'single',
    });
    
    await historyEntry.save();

    if (!emailSent && this.resend) {
      throw new Error(`Failed to send email: ${errorMessage}`);
    }

    return {
      message: emailSent ? 'Email sent successfully' : 'Email saved to history (sending disabled)',
      email: {
        to: dto.to,
        subject,
        body,
        templateUsed: template.name,
        sent: emailSent,
      },
    };
  }

  // ================================
  // GET EMAIL STATISTICS
  // ================================
  async getEmailStatistics(filters?: { 
    startDate?: Date; 
    endDate?: Date;
    templateName?: string;
    sentBy?: string;
  }) {
    const query: any = {};
    
    // Apply filters
    if (filters?.templateName) {
      query.templateName = filters.templateName;
    }
    
    if (filters?.sentBy) {
      query.sentBy = filters.sentBy;
    }
    
    if (filters?.startDate || filters?.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.createdAt.$lte = filters.endDate;
      }
    }
    
    // Get total counts
    const [totalEmails, successfulEmails, failedEmails] = await Promise.all([
      this.emailHistoryModel.countDocuments(query).exec(),
      this.emailHistoryModel.countDocuments({ ...query, success: true }).exec(),
      this.emailHistoryModel.countDocuments({ ...query, success: false }).exec(),
    ]);
    
    // Get counts by send type
    const [singleEmails, bulkEmails] = await Promise.all([
      this.emailHistoryModel.countDocuments({ ...query, sendType: 'single' }).exec(),
      this.emailHistoryModel.countDocuments({ ...query, sendType: 'bulk' }).exec(),
    ]);
    
    // Get top templates
    const topTemplates = await this.emailHistoryModel.aggregate([
      { $match: query },
      { $group: { 
        _id: '$templateName', 
        count: { $sum: 1 },
        successful: { $sum: { $cond: [{ $eq: ['$success', true] }, 1, 0] }},
        failed: { $sum: { $cond: [{ $eq: ['$success', false] }, 1, 0] }}
      }},
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    // Get top senders
    const topSenders = await this.emailHistoryModel.aggregate([
      { $match: query },
      { $group: { 
        _id: '$sentBy', 
        email: { $first: '$sentByEmail' },
        count: { $sum: 1 },
        successful: { $sum: { $cond: [{ $eq: ['$success', true] }, 1, 0] }},
        failed: { $sum: { $cond: [{ $eq: ['$success', false] }, 1, 0] }}
      }},
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    // Get daily counts for chart data (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const dailyStats = await this.emailHistoryModel.aggregate([
      { $match: { 
        ...query, 
        createdAt: { $gte: thirtyDaysAgo } 
      }},
      { $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        date: { $first: '$createdAt' },
        total: { $sum: 1 },
        successful: { $sum: { $cond: [{ $eq: ['$success', true] }, 1, 0] }},
        failed: { $sum: { $cond: [{ $eq: ['$success', false] }, 1, 0] }}
      }},
      { $sort: { date: 1 } }
    ]);
    
    // Calculate success rate
    const successRate = totalEmails > 0 ? Math.round((successfulEmails / totalEmails) * 100) : 0;
    
    // Calculate open and click rates (mock for now - would need tracking)
    const openRate = 0;
    const clickRate = 0;
    const failureRate = totalEmails > 0 ? Math.round((failedEmails / totalEmails) * 100) : 0;
    
    // Get date range for period
    const now = new Date();
    const periodStart = new Date();
    periodStart.setDate(periodStart.getDate() - 30);
    
    return {
      message: 'Email statistics retrieved successfully',
      totalSent: totalEmails,
      totalOpened: 0, // Would need tracking implementation
      totalClicked: 0, // Would need tracking implementation
      totalFailed: failedEmails,
      openRate: openRate,
      clickRate: clickRate,
      failureRate: failureRate,
      period: {
        start: periodStart.toISOString(),
        end: now.toISOString(),
      },
      summary: {
        totalEmails,
        successfulEmails,
        failedEmails,
        successRate,
        singleEmails,
        bulkEmails
      },
      topTemplates: topTemplates.map(t => ({
        templateName: t._id,
        total: t.count,
        successful: t.successful,
        failed: t.failed,
        successRate: t.count > 0 ? Math.round((t.successful / t.count) * 100) : 0
      })),
      topSenders: topSenders.map(s => ({
        userId: s._id,
        email: s.email,
        total: s.count,
        successful: s.successful,
        failed: s.failed,
        successRate: s.count > 0 ? Math.round((s.successful / s.count) * 100) : 0
      })),
      dailyStats: dailyStats.map(d => ({
        date: d.date,
        total: d.total,
        successful: d.successful,
        failed: d.failed
      }))
    };
  }

  // ================================
  // GET EMAIL HISTORY
  // ================================
  async getEmailHistory(page: number = 1, limit: number = 10, filters?: { 
    templateName?: string; 
    recipientEmail?: string; 
    sentBy?: string; 
    sendType?: 'single' | 'bulk'; 
    startDate?: Date; 
    endDate?: Date 
  }) {
    const skip = (page - 1) * limit;
    
    const query: any = {};
    
    if (filters?.templateName) {
      query.templateName = filters.templateName;
    }
    
    if (filters?.recipientEmail) {
      query.recipientEmail = filters.recipientEmail;
    }
    
    if (filters?.sentBy) {
      query.sentBy = filters.sentBy;
    }
    
    if (filters?.sendType) {
      query.sendType = filters.sendType;
    }
    
    if (filters?.startDate || filters?.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.createdAt.$lte = filters.endDate;
      }
    }
    
    const [history, total] = await Promise.all([
      this.emailHistoryModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.emailHistoryModel.countDocuments(query).exec(),
    ]);
    
    // Map to frontend expected format
    const mappedHistory = history.map((item: any) => ({
      id: item._id.toString(),
      templateId: item.templateName,
      templateName: item.templateName,
      to: [item.recipientEmail],
      cc: [],
      bcc: [],
      subject: item.subject,
      status: item.success ? 'sent' : 'failed',
      sentAt: item.createdAt,
      openedAt: null,
      clickedAt: null,
    }));
    
    return {
      message: 'Email history retrieved successfully',
      history: mappedHistory,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ================================
  // SEND BULK EMAILS
  // ================================
  async sendBulkEmail(dto: SendBulkEmailDto, userId: string, userEmail: string) {
    const template = await this.emailTemplateModel.findOne({ 
      name: dto.templateName,
      isActive: true 
    }).exec();
    
    if (!template) {
      throw new NotFoundException(`Active template '${dto.templateName}' not found`);
    }

    // Generate bulk job ID
    const bulkJobId = `bulk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const results: Array<{
      to: string;
      success: boolean;
      email?: {
        to: string;
        subject: string;
        body: string;
        templateUsed: string;
      };
      error?: string;
    }> = [];

    const historyEntries: Array<Partial<EmailHistory>> = [];

    for (const recipient of dto.recipients) {
      try {
        // Combine common variables with recipient-specific variables
        const allVariables = {
          ...dto.commonVariables,
          ...recipient.variables,
        };

        // Replace variables in template
        let subject = template.subject;
        let body = template.body;

        if (allVariables) {
          for (const [key, value] of Object.entries(allVariables)) {
            const regex = new RegExp(`{{${key}}}`, 'g');
            subject = subject.replace(regex, value);
            body = body.replace(regex, value);
          }
        }

        let emailSent = false;
        let errorMessage = '';

        // Send actual email via Resend if configured
        if (this.resend) {
          try {
            const fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'netWatch <noreply@tarek-dhokkar.dev>';
            const result = await this.resend.emails.send({
              from: fromEmail,
              to: recipient.email,
              subject: subject,
              html: body,
            });
            
            if (result.error) {
              errorMessage = result.error.message;
              console.error('Resend error for', recipient.email, ':', result.error);
            } else {
              emailSent = true;
              console.log('Bulk email sent to', recipient.email, 'via Resend');
            }
          } catch (error) {
            errorMessage = error.message;
            console.error('Failed to send bulk email to', recipient.email, ':', error);
          }
        } else {
          console.log('Resend not configured - bulk email not sent to', recipient.email);
          errorMessage = 'Email service not configured';
        }

        // Prepare history entry
        historyEntries.push({
          templateName: template.name,
          recipientEmail: recipient.email,
          subject,
          body,
          sentBy: userId,
          sentByEmail: userEmail,
          success: emailSent,
          errorMessage: errorMessage || undefined,
          variables: allVariables,
          sendType: 'bulk',
          bulkJobId,
        });

        results.push({
          to: recipient.email,
          success: emailSent,
          email: emailSent ? {
            to: recipient.email,
            subject,
            body,
            templateUsed: template.name,
          } : undefined,
          error: errorMessage || undefined,
        });
      } catch (error) {
        // Save failed attempt to history
        historyEntries.push({
          templateName: template.name,
          recipientEmail: recipient.email,
          subject: '',
          body: '',
          sentBy: userId,
          sentByEmail: userEmail,
          success: false,
          errorMessage: error.message,
          variables: { ...dto.commonVariables, ...recipient.variables },
          sendType: 'bulk',
          bulkJobId,
        });

        results.push({
          to: recipient.email,
          success: false,
          error: error.message,
        });
      }
    }

    // Save all history entries
    if (historyEntries.length > 0) {
      await this.emailHistoryModel.insertMany(historyEntries);
    }

    return {
      message: 'Bulk email processing completed',
      totalRecipients: dto.recipients.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      bulkJobId,
      results,
    };
  }
}
