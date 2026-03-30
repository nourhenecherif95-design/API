import { IsString, IsArray, IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTemplateDto {
  @ApiPropertyOptional({ example: 'Welcome to Ruiji!', description: 'Email subject' })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiPropertyOptional({ example: '<h1>Welcome {{userName}}!</h1>', description: 'HTML body with variables' })
  @IsOptional()
  @IsString()
  body?: string;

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
