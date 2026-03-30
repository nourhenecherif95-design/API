import api from './axios';
import { mailingMockApi } from './mockService';

// Enable mock mode - set to false when backend is ready
const USE_MOCK = false;

// Types
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTemplatePayload {
  name: string;
  subject: string;
  body: string;
  variables?: string[];
}

export interface UpdateTemplatePayload {
  name?: string;
  subject?: string;
  body?: string;
  variables?: string[];
}

export interface SendEmailPayload {
  templateName?: string;  // Template name (required by backend)
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  body?: string;
  variables?: Record<string, any>;
  attachments?: string[];
}

export interface BulkSendPayload {
  templateName: string;  // Template name (required by backend)
  recipients: {
    email: string;
    variables?: Record<string, any>;
  }[];
}

export interface EmailHistoryItem {
  id: string;
  templateId?: string;
  templateName?: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  status: 'sent' | 'failed' | 'pending';
  sentAt: string;
  openedAt?: string;
  clickedAt?: string;
}

export interface EmailStats {
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  totalFailed: number;
  openRate: number;
  clickRate: number;
  failureRate: number;
  period: {
    start: string;
    end: string;
  };
}

export interface TemplateListResponse {
  templates: EmailTemplate[];
  total: number;
}

export interface HistoryListResponse {
  history: EmailHistoryItem[];
  total: number;
  page: number;
  limit: number;
}

// API Functions - Mailing System
export const mailingApi = {
  // Templates Management
  async createTemplate(payload: CreateTemplatePayload): Promise<EmailTemplate> {
    if (USE_MOCK) {
      return await mailingMockApi.templates.create(payload);
    }
    const response = await api.post('/mailing/templates', payload);
    return response.data;
  },

  async listTemplates(): Promise<TemplateListResponse> {
    if (USE_MOCK) {
      return await mailingMockApi.templates.list();
    }
    const response = await api.get('/mailing/templates');
    return response.data;
  },

  async updateTemplate(id: string, payload: UpdateTemplatePayload): Promise<EmailTemplate> {
    if (USE_MOCK) {
      return await mailingMockApi.templates.update(id, payload);
    }
    const response = await api.put(`/mailing/templates/${id}`, payload);
    return response.data;
  },

  async deleteTemplate(id: string): Promise<{ message: string }> {
    if (USE_MOCK) {
      return await mailingMockApi.templates.delete(id);
    }
    const response = await api.delete(`/mailing/templates/${id}`);
    return response.data;
  },

  async getTemplate(id: string): Promise<EmailTemplate> {
    if (USE_MOCK) {
      return await mailingMockApi.templates.get(id);
    }
    const response = await api.get(`/mailing/templates/${id}`);
    return response.data;
  },

  // Email Sending
  async sendEmail(payload: SendEmailPayload): Promise<{ message: string; emailId: string }> {
    if (USE_MOCK) {
      return await mailingMockApi.send.sendEmail(payload);
    }
    const response = await api.post('/mailing/send', payload);
    return response.data;
  },

  async sendBulkEmail(payload: BulkSendPayload): Promise<{ message: string; totalSent: number }> {
    if (USE_MOCK) {
      return await mailingMockApi.send.sendBulk(payload);
    }
    const response = await api.post('/mailing/send/bulk', payload);
    return response.data;
  },

  // History & Statistics
  async getHistory(params?: { page?: number; limit?: number; status?: string }): Promise<HistoryListResponse> {
    if (USE_MOCK) {
      return await mailingMockApi.history.get(params);
    }
    const response = await api.get('/mailing/history', { params });
    return response.data;
  },

  async getStats(params?: { startDate?: string; endDate?: string }): Promise<EmailStats> {
    if (USE_MOCK) {
      return await mailingMockApi.stats.get(params);
    }
    const response = await api.get('/mailing/stats', { params });
    return response.data;
  },
};
