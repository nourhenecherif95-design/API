import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, IsEnum, IsNumber } from 'class-validator';

export class UploadAssetDto {
  @ApiPropertyOptional({ example: 'Company Logo' })
  @IsOptional()
  @IsString()
  altText?: string;

  @ApiPropertyOptional({ example: 'Main logo for the company website' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: ['logo', 'branding'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ example: 'image', enum: ['image', 'document', 'video', 'other'] })
  @IsOptional()
  @IsEnum(['image', 'document', 'video', 'other'])
  type?: 'image' | 'document' | 'video' | 'other';

  @ApiPropertyOptional({ example: 'public', enum: ['public', 'private', 'admin'] })
  @IsOptional()
  @IsEnum(['public', 'private', 'admin'])
  accessLevel?: 'public' | 'private' | 'admin';
}