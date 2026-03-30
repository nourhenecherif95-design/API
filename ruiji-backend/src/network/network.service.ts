import { Injectable } from '@nestjs/common';

@Injectable()
export class NetworkService {
  // Mock data for network status
  async getNetworkStatus() {
    return {
      status: 'healthy',
      uptime: '99.9%',
      totalDevices: 8,
      onlineDevices: 8,
      offlineDevices: 0,
      lastUpdated: new Date().toISOString(),
    };
  }

  // Mock data for network devices
  async getDevices() {
    return {
      devices: [
        { id: '1', name: 'Router Principal', type: 'router', status: 'online', ip: '192.168.1.1' },
        { id: '2', name: 'Switch Core', type: 'switch', status: 'online', ip: '192.168.1.2' },
        { id: '3', name: 'AP Floor 1', type: 'access-point', status: 'online', ip: '192.168.1.10' },
        { id: '4', name: 'AP Floor 2', type: 'access-point', status: 'online', ip: '192.168.1.11' },
        { id: '5', name: 'Firewall', type: 'firewall', status: 'online', ip: '192.168.1.5' },
      ],
    };
  }

  // Mock data for network alerts
  async getAlerts() {
    return {
      alerts: [
        { id: '1', severity: 'warning', message: 'High bandwidth usage on Router Principal', timestamp: new Date().toISOString() },
        { id: '2', severity: 'info', message: 'Device AP Floor 1 restarted', timestamp: new Date().toISOString() },
      ],
    };
  }
}
