import { IsString, IsObject, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendEmailDto {
  @ApiProperty({ example: 'welcome-email', description: 'Template name to use' })
  @IsString()
  templateName: string;

  @ApiProperty({ example: 'user@company.com', description: 'Recipient email address' })
  @IsEmail()
  to: string;

  @ApiPropertyOptional({ example: { userName: 'John', companyName: 'Ruiji' }, description: 'Variables to replace in template' })
  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;
}
