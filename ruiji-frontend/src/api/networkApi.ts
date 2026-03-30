import api from './axios';

export interface NetworkStatus {
  status: string;
  uptime: string;
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  lastUpdated: string;
}

export interface NetworkDevice {
  id: string;
  name: string;
  type: string;
  status: string;
  ip: string;
}

export interface NetworkAlert {
  id: string;
  severity: string;
  message: string;
  timestamp: string;
}

export const networkApi = {
  getStatus: async (): Promise<NetworkStatus> => {
    const response = await api.get('/network/status');
    return response.data;
  },

  getDevices: async (): Promise<NetworkDevice[]> => {
    const response = await api.get('/network/devices');
    return response.data.devices;
  },

  getAlerts: async (): Promise<NetworkAlert[]> => {
    const response = await api.get('/network/alerts');
    return response.data.alerts;
  },
};
