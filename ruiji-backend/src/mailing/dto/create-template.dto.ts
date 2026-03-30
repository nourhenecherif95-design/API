import { IsString, IsArray, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTemplateDto {
  @ApiProperty({ example: 'welcome-email', description: 'Unique template name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Welcome to Ruiji!', description: 'Email subject' })
  @IsString()
  subject: string;

  @ApiProperty({ example: '<h1>Welcome {{userName}}!</h1>', description: 'HTML body with variables' })
  @IsString()
  body: string;

  @ApiPropertyOptional({ example: ['userName', 'companyName'], description: 'Variable names used in template' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  variables?: string[];

  @ApiPropertyOptional({ example: true, description: 'Whether template is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 'Sent to new users on registration', description: 'Template description' })
  @IsOptional()
  @IsString()
  description?: string;
}
