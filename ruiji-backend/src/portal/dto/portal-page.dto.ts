import { IsString, IsBoolean, IsOptional, IsArray, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePortalPageDto {
  @ApiProperty({ example: 'Welcome Page', description: 'Page title' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'welcome-page', description: 'URL slug (must be unique)' })
  @IsString()
  slug: string;

  @ApiProperty({ example: '<h1>Welcome</h1><p>Content here</p>', description: 'Page content (HTML)' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ example: true, description: 'Whether page is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: false, description: 'Whether page is publicly accessible' })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ example: ['documentation', 'guide'], description: 'Page tags' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ example: { layout: 'default', template: 'standard' }, description: 'Additional metadata' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UpdatePortalPageDto {
  @ApiPropertyOptional({ example: 'Updated Welcome Page' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'updated-welcome-page' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ example: '<h1>Updated Content</h1>' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ example: ['updated', 'new'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ example: { layout: 'updated' } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}