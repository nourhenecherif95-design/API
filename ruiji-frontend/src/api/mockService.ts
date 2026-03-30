import type { User, Role, AuthTokens, LoginCredentials, CreateUserPayload, UpdateUserPayload, PaginatedResponse } from '@/types';
import type { EmailTemplate, EmailHistoryItem, EmailStats, CreateTemplatePayload, UpdateTemplatePayload, SendEmailPayload, BulkSendPayload } from './mailingApi';

// Mock users database
let mockUsers: (User & { password: string })[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@netwatch.io',
    password: 'admin123',
    role: 'ADMIN',
    createdAt: '2025-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Sarah Manager',
    email: 'manager@netwatch.io',
    password: 'manager123',
    role: 'MANAGER',
    createdAt: '2025-02-01T10:00:00Z',
  },
  {
    id: '3',
    name: 'John Manager',
    email: 'tech@netwatch.io',
    password: 'tech123',
    role: 'MANAGER',
    createdAt: '2025-02-10T10:00:00Z',
  },
  {
    id: '4',
    name: 'Emily Chen',
    email: 'emily@netwatch.io',
    password: 'pass123',
    role: 'MANAGER',
    createdAt: '2025-02-12T10:00:00Z',
  },
  {
    id: '5',
    name: 'Michael Torres',
    email: 'michael@netwatch.io',
    password: 'pass123',
    role: 'MANAGER',
    createdAt: '2025-02-14T10:00:00Z',
  },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const generateToken = () => Math.random().toString(36).substring(2) + Date.now().toString(36);

const stripPassword = (user: typeof mockUsers[0]): User => {
  const { password, ...rest } = user;
  return rest;
};

export const mockApi = {
  auth: {
    async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens }> {
      await delay(800);
      const user = mockUsers.find(u => u.email === credentials.email && u.password === credentials.password);
      if (!user) throw new Error('Invalid email or password');
      return {
        user: stripPassword(user),
        tokens: { accessToken: generateToken(), refreshToken: generateToken() },
      };
    },

    async forgotPassword(email: string): Promise<{ message: string }> {
      await delay(800);
      const user = mockUsers.find(u => u.email === email);
      if (!user) throw new Error('No account found with this email');
      return { message: 'Password reset link sent to your email' };
    },

    async resetPassword(_token: string, _password: string): Promise<{ message: string }> {
      await delay(800);
      return { message: 'Password reset successfully' };
    },

    async refreshToken(_refreshToken: string): Promise<AuthTokens> {
      await delay(300);
      return { accessToken: generateToken(), refreshToken: generateToken() };
    },

    async me(userId: string): Promise<User> {
      await delay(400);
      const user = mockUsers.find(u => u.id === userId);
      if (!user) throw new Error('User not found');
      return stripPassword(user);
    },
  },

  users: {
    async list(params?: { page?: number; limit?: number; search?: string; role?: Role }): Promise<PaginatedResponse<User>> {
      await delay(600);
      let filtered = [...mockUsers];
      if (params?.search) {
        const s = params.search.toLowerCase();
        filtered = filtered.filter(u => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
      }
      if (params?.role) {
        filtered = filtered.filter(u => u.role === params.role);
      }
      const page = params?.page || 1;
      const limit = params?.limit || 10;
      const start = (page - 1) * limit;
      return {
        data: filtered.slice(start, start + limit).map(stripPassword),
        total: filtered.length,
        page,
        limit,
      };
    },

    async create(payload: CreateUserPayload): Promise<User> {
      await delay(600);
      if (mockUsers.find(u => u.email === payload.email)) throw new Error('Email already exists');
      const newUser = {
        id: String(Date.now()),
        name: payload.name,
        email: payload.email,
        password: payload.password,
        role: payload.role,
        createdAt: new Date().toISOString(),
      };
      mockUsers.push(newUser);
      return stripPassword(newUser);
    },

    async update(id: string, payload: UpdateUserPayload): Promise<User> {
      await delay(600);
      const index = mockUsers.findIndex(u => u.id === id);
      if (index === -1) throw new Error('User not found');
      mockUsers[index] = { ...mockUsers[index], ...payload };
      return stripPassword(mockUsers[index]);
    },

    async delete(id: string): Promise<void> {
      await delay(600);
      const index = mockUsers.findIndex(u => u.id === id);
      if (index === -1) throw new Error('User not found');
      mockUsers = mockUsers.filter(u => u.id !== id);
    },

    async updateProfile(id: string, payload: { name?: string }): Promise<User> {
      await delay(600);
      const index = mockUsers.findIndex(u => u.id === id);
      if (index === -1) throw new Error('User not found');
      if (payload.name) mockUsers[index].name = payload.name;
      return stripPassword(mockUsers[index]);
    },

    async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
      await delay(600);
      const user = mockUsers.find(u => u.id === id);
      if (!user) throw new Error('User not found');
      if (user.password !== currentPassword) throw new Error('Current password is incorrect');
      user.password = newPassword;
    },

    async deleteAccount(id: string): Promise<void> {
      await delay(600);
      mockUsers = mockUsers.filter(u => u.id !== id);
    },
  },
};

// Mock mailing database
let mockTemplates: EmailTemplate[] = [
  {
    id: '1',
    name: 'Welcome Email',
    subject: 'Welcome to NetWatch!',
    body: 'Hello {userName},\n\nWelcome to NetWatch! We\'re excited to have you on board.\n\nBest regards,\nThe NetWatch Team',
    variables: ['userName'],
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Password Reset',
    subject: 'Reset Your Password',
    body: 'Hi {userName},\n\nYou requested a password reset. Click the link below:\n{resetLink}\n\nIf you didn\'t request this, ignore this email.',
    variables: ['userName', 'resetLink'],
    createdAt: '2025-01-20T10:00:00Z',
    updatedAt: '2025-01-20T10:00:00Z',
  },
  {
    id: '3',
    name: 'Network Alert',
    subject: 'Alert: {alertType} Detected',
    body: 'Dear Administrator,\n\nA {alertType} has been detected on device {deviceName}.\n\nIP Address: {ipAddress}\nTime: {timestamp}\n\nPlease take immediate action.',
    variables: ['alertType', 'deviceName', 'ipAddress', 'timestamp'],
    createdAt: '2025-02-01T10:00:00Z',
    updatedAt: '2025-02-01T10:00:00Z',
  },
];

let mockEmailHistory: EmailHistoryItem[] = [
  {
    id: '1',
    templateId: '1',
    templateName: 'Welcome Email',
    to: ['john@example.com'],
    subject: 'Welcome to NetWatch!',
    status: 'sent',
    sentAt: '2025-02-15T10:00:00Z',
    openedAt: '2025-02-15T11:00:00Z',
    clickedAt: '2025-02-15T11:05:00Z',
  },
  {
    id: '2',
    templateId: '2',
    templateName: 'Password Reset',
    to: ['sarah@example.com'],
    subject: 'Reset Your Password',
    status: 'sent',
    sentAt: '2025-02-16T14:30:00Z',
    openedAt: '2025-02-16T15:00:00Z',
  },
  {
    id: '3',
    templateId: '3',
    templateName: 'Network Alert',
    to: ['admin@example.com', 'tech@example.com'],
    subject: 'Alert: High CPU Usage Detected',
    status: 'sent',
    sentAt: '2025-02-17T09:15:00Z',
    openedAt: '2025-02-17T09:20:00Z',
    clickedAt: '2025-02-17T09:25:00Z',
  },
  {
    id: '4',
    templateId: undefined,
    to: ['test@example.com'],
    subject: 'Test Email',
    status: 'failed',
    sentAt: '2025-02-18T16:00:00Z',
  },
];

export const mailingMockApi = {
  templates: {
    async create(payload: CreateTemplatePayload): Promise<EmailTemplate> {
      await delay(600);
      const newTemplate: EmailTemplate = {
        id: String(Date.now()),
        name: payload.name,
        subject: payload.subject,
        body: payload.body,
        variables: payload.variables,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      mockTemplates.push(newTemplate);
      return newTemplate;
    },

    async list(): Promise<{ templates: EmailTemplate[]; total: number }> {
      await delay(400);
      return {
        templates: [...mockTemplates],
        total: mockTemplates.length,
      };
    },

    async update(id: string, payload: UpdateTemplatePayload): Promise<EmailTemplate> {
      await delay(600);
      const index = mockTemplates.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Template not found');
      mockTemplates[index] = {
        ...mockTemplates[index],
        ...payload,
        updatedAt: new Date().toISOString(),
      };
      return mockTemplates[index];
    },

    async delete(id: string): Promise<{ message: string }> {
      await delay(400);
      const index = mockTemplates.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Template not found');
      mockTemplates = mockTemplates.filter(t => t.id !== id);
      return { message: 'Template deleted successfully' };
    },

    async get(id: string): Promise<EmailTemplate> {
      await delay(400);
      const template = mockTemplates.find(t => t.id === id);
      if (!template) throw new Error('Template not found');
      return template;
    },
  },

  send: {
    async sendEmail(payload: SendEmailPayload): Promise<{ message: string; emailId: string }> {
      await delay(800);
      const emailId = String(Date.now());
      const historyItem: EmailHistoryItem = {
        id: emailId,
        templateId: payload.templateId,
        templateName: payload.templateId ? mockTemplates.find(t => t.id === payload.templateId)?.name : undefined,
        to: payload.to,
        cc: payload.cc,
        bcc: payload.bcc,
        subject: payload.subject || 'No Subject',
        status: Math.random() > 0.1 ? 'sent' : 'failed',
        sentAt: new Date().toISOString(),
      };
      mockEmailHistory.unshift(historyItem);
      return { message: 'Email sent successfully', emailId };
    },

    async sendBulk(payload: BulkSendPayload): Promise<{ message: string; totalSent: number }> {
      await delay(1200);
      let sent = 0;
      for (const recipient of payload.recipients) {
        const emailId = String(Date.now() + sent);
        const historyItem: EmailHistoryItem = {
          id: emailId,
          templateId: payload.templateId,
          templateName: mockTemplates.find(t => t.id === payload.templateId)?.name,
          to: [recipient.email],
          subject: mockTemplates.find(t => t.id === payload.templateId)?.subject || 'Bulk Email',
          status: Math.random() > 0.05 ? 'sent' : 'failed',
          sentAt: new Date().toISOString(),
        };
        mockEmailHistory.unshift(historyItem);
        sent++;
      }
      return { message: `Bulk email sent successfully`, totalSent: sent };
    },
  },

  history: {
    async get(params?: { page?: number; limit?: number; status?: string }): Promise<{ history: EmailHistoryItem[]; total: number; page: number; limit: number }> {
      await delay(400);
      let filtered = [...mockEmailHistory];
      if (params?.status) {
        filtered = filtered.filter(h => h.status === params.status);
      }
      const page = params?.page || 1;
      const limit = params?.limit || 10;
      const start = (page - 1) * limit;
      return {
        history: filtered.slice(start, start + limit),
        total: filtered.length,
        page,
        limit,
      };
    },
  },

  stats: {
    async get(_params?: { startDate?: string; endDate?: string }): Promise<EmailStats> {
      await delay(400);
      const totalSent = mockEmailHistory.filter(h => h.status === 'sent').length;
      const totalFailed = mockEmailHistory.filter(h => h.status === 'failed').length;
      const totalOpened = mockEmailHistory.filter(h => h.openedAt).length;
      const totalClicked = mockEmailHistory.filter(h => h.clickedAt).length;
      
      return {
        totalSent,
        totalOpened,
        totalClicked,
        totalFailed,
        openRate: totalSent > 0 ? (totalOpened / totalSent) * 100 : 0,
        clickRate: totalSent > 0 ? (totalClicked / totalSent) * 100 : 0,
        failureRate: totalSent > 0 ? (totalFailed / totalSent) * 100 : 0,
        period: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString(),
        },
      };
    },
  },
};
