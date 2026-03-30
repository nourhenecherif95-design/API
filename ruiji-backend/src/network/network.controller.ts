import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { NetworkService } from './network.service';
import { JwtGuard } from '../auth/guards/jwt.guard';

@ApiTags('Network')
@Controller('network')
export class NetworkController {
  constructor(private readonly networkService: NetworkService) {}

  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('status')
  @ApiOperation({ summary: 'Get global network status' })
  @ApiResponse({ status: 200, description: 'Network status retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getNetworkStatus() {
    return this.networkService.getNetworkStatus();
  }

  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('devices')
  @ApiOperation({ summary: 'List all network devices' })
  @ApiResponse({ status: 200, description: 'Devices retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getDevices() {
    return this.networkService.getDevices();
  }

  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('alerts')
  @ApiOperation({ summary: 'Get critical network alerts' })
  @ApiResponse({ status: 200, description: 'Alerts retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAlerts() {
    return this.networkService.getAlerts();
  }
}
