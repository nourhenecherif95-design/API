import api from './axios';
import type { PortalPage, CreatePortalPagePayload, UpdatePortalPagePayload } from '@/types';

// Types for theme and layout customization
export interface ThemeConfig {
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  fontFamily?: string;
  logoUrl?: string;
  faviconUrl?: string;
  customCss?: string;
}

export interface LayoutConfig {
  layout: 'centered' | 'left' | 'right';
  showLogo: boolean;
  showFooter: boolean;
  footerText?: string;
  backgroundImage?: string;
  customHeader?: string;
  customFooter?: string;
}

export interface UploadResponse {
  url: string;
  filename: string;
  size: number;
  originalName?: string;
}

export interface UploadAssetResponse {
  message: string;
  asset: UploadResponse;
  page?: any;
}

export const portalApi = {
  // Create a new portal page
  createPage: async (payload: CreatePortalPagePayload): Promise<PortalPage> => {
    const response = await api.post('/portal/pages', payload);
    return response.data;
  },

  // List all portal pages
  listPages: async (params?: { page?: number; limit?: number }): Promise<PortalPage[]> => {
    try {
      // Try with pagination params first
      const response = await api.get('/portal/pages', {
        params: {
          page: params?.page || 1,
          limit: params?.limit || 10
        }
      });
      
      // Handle different response formats
      if (Array.isArray(response.data)) {
        return response.data;
      } else if (response.data?.pages) {
        return response.data.pages;
      } else if (response.data?.data) {
        return response.data.data;
      }
      return [];
    } catch (error: any) {
      // If fails with params, try without
      console.warn('Failed with params, trying without params...', error.message);
      const fallbackResponse = await api.get('/portal/pages');
      
      if (Array.isArray(fallbackResponse.data)) {
        return fallbackResponse.data;
      } else if (fallbackResponse.data?.pages) {
        return fallbackResponse.data.pages;
      } else if (fallbackResponse.data?.data) {
        return fallbackResponse.data.data;
      }
      return [];
    }
  },

  // Update a portal page
  updatePage: async (id: string, payload: UpdatePortalPagePayload): Promise<PortalPage> => {
    const response = await api.put(`/portal/pages/${id}`, payload);
    return response.data;
  },

  // Publish a portal page
  publishPage: async (id: string): Promise<PortalPage> => {
    const response = await api.patch(`/portal/pages/${id}/publish`);
    return response.data;
  },

  // Unpublish a portal page
  unpublishPage: async (id: string): Promise<PortalPage> => {
    const response = await api.patch(`/portal/pages/${id}/unpublish`);
    return response.data;
  },

  // Delete a portal page (optional, if backend supports it)
  deletePage: async (id: string): Promise<void> => {
    await api.delete(`/portal/pages/${id}`);
  },

  // ==================== FRONT CUSTOMISATION APIs ====================

  // Update theme/branding configuration
  updateTheme: async (theme: ThemeConfig): Promise<ThemeConfig> => {
    const response = await api.put('/portal/theme/default', theme);
    // Handle wrapped response from backend
    const data = response.data?.theme || response.data;
    return data;
  },

  // Get current theme configuration
  getTheme: async (): Promise<ThemeConfig> => {
    const response = await api.get('/portal/theme');
    // Handle wrapped response from backend
    const data = response.data?.theme || response.data;
    return data;
  },

  // Update layout configuration
  updateLayout: async (layout: LayoutConfig): Promise<LayoutConfig> => {
    const response = await api.put('/portal/layout/default', layout);
    // Handle wrapped response from backend
    const data = response.data?.layout || response.data;
    return data;
  },

  // Get current layout configuration
  getLayout: async (): Promise<LayoutConfig> => {
    const response = await api.get('/portal/layout');
    // Handle wrapped response from backend
    const data = response.data?.layout || response.data;
    return data;
  },


  // Upload assets (images, logos, etc.)
  uploadAsset: async (file: File): Promise<UploadAssetResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/portal/assets/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Upload multiple assets
  uploadMultipleAssets: async (files: File[]): Promise<UploadResponse[]> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    
    const response = await api.post('/portal/assets/upload-multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete an uploaded asset
  deleteAsset: async (filename: string): Promise<void> => {
    await api.delete(`/portal/assets/${filename}`);
  },

  // List all uploaded assets
  listAssets: async (): Promise<UploadResponse[]> => {
    const response = await api.get('/portal/assets');
    // Handle wrapped response from backend
    const data = response.data?.data || response.data?.assets || response.data;
    return Array.isArray(data) ? data : [];
  },
};
