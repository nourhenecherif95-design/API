import { IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePreferencesDto {
  @ApiPropertyOptional({ description: 'Enable email notifications' })
  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;

  @ApiPropertyOptional({ description: 'Enable SMS notifications' })
  @IsOptional()
  @IsBoolean()
  smsNotifications?: boolean;

  @ApiPropertyOptional({ description: 'Enable push notifications' })
  @IsOptional()
  @IsBoolean()
  pushNotifications?: boolean;

  @ApiPropertyOptional({ description: 'Alert when device goes offline' })
  @IsOptional()
  @IsBoolean()
  alertOnDeviceOffline?: boolean;

  @ApiPropertyOptional({ description: 'Alert on high network latency' })
  @IsOptional()
  @IsBoolean()
  alertOnHighLatency?: boolean;

  @ApiPropertyOptional({ description: 'Receive weekly reports' })
  @IsOptional()
  @IsBoolean()
  weeklyReports?: boolean;
}
