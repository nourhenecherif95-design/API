export type Role = 'ADMIN' | 'MANAGER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: Role;
}

export interface UpdateProfilePayload {
  name?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface PortalPage {
  id: string;
  name: string;
  slug: string;
  content: string;
  template?: string;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  metadata?: {
    template?: string;
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    layout?: string;
    showLogo?: boolean;
    logoUrl?: string;
    fontFamily?: string;
    // Asset fields
    filename?: string;
    originalName?: string;
    url?: string;
    fullUrl?: string;
    mimeType?: string;
    size?: number;
    type?: string;
    assetType?: string;
  };
}

export interface CreatePortalPagePayload {
  title: string;
  slug: string;
  content: string;
  template?: string;
  metadata?: {
    template?: string;
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    layout?: string;
    showLogo?: boolean;
    logoUrl?: string;
    fontFamily?: string;
  };
}

export interface UpdatePortalPagePayload {
  title?: string;
  slug?: string;
  content?: string;
  template?: string;
  metadata?: {
    template?: string;
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    layout?: string;
    showLogo?: boolean;
    logoUrl?: string;
    fontFamily?: string;
  };
}
