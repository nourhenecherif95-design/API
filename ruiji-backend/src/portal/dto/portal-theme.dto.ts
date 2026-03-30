import { IsString, IsBoolean, IsOptional, IsObject, IsHexColor, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class LogoDto {
  @ApiPropertyOptional({ example: 'https://example.com/logo.png' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({ example: 'Company Logo' })
  @IsOptional()
  @IsString()
  alt?: string;

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  width?: number;

  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  height?: number;
}

class FaviconDto {
  @ApiPropertyOptional({ example: 'https://example.com/favicon.ico' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({ example: 'image/x-icon' })
  @IsOptional()
  @IsString()
  type?: string;
}

export class UpdatePortalThemeDto {
  @ApiPropertyOptional({ example: 'Corporate Theme' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '#007bff' })
  @IsOptional()
  @IsHexColor()
  primaryColor?: string;

  @ApiPropertyOptional({ example: '#28a745' })
  @IsOptional()
  @IsHexColor()
  secondaryColor?: string;

  @ApiPropertyOptional({ example: '#ffffff' })
  @IsOptional()
  @IsHexColor()
  backgroundColor?: string;

  @ApiPropertyOptional({ example: '#f8f9fa' })
  @IsOptional()
  @IsHexColor()
  sidebarColor?: string;

  @ApiPropertyOptional({ example: '#343a40' })
  @IsOptional()
  @IsHexColor()
  textColor?: string;

  @ApiPropertyOptional({ example: '#6c757d' })
  @IsOptional()
  @IsHexColor()
  mutedTextColor?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ example: { 'custom-class': { color: '#ff0000' } } })
  @IsOptional()
  @IsObject()
  customCss?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => LogoDto)
  logo?: LogoDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => FaviconDto)
  favicon?: FaviconDto;
}

export class CreatePortalThemeDto {
  @ApiProperty({ example: 'Corporate Theme' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'corporate-theme' })
  @IsString()
  themeKey: string;

  @ApiPropertyOptional({ example: '#007bff' })
  @IsOptional()
  @IsHexColor()
  primaryColor?: string;

  @ApiPropertyOptional({ example: '#28a745' })
  @IsOptional()
  @IsHexColor()
  secondaryColor?: string;

  @ApiPropertyOptional({ example: '#ffffff' })
  @IsOptional()
  @IsHexColor()
  backgroundColor?: string;

  @ApiPropertyOptional({ example: '#f8f9fa' })
  @IsOptional()
  @IsHexColor()
  sidebarColor?: string;

  @ApiPropertyOptional({ example: '#343a40' })
  @IsOptional()
  @IsHexColor()
  textColor?: string;

  @ApiPropertyOptional({ example: '#6c757d' })
  @IsOptional()
  @IsHexColor()
  mutedTextColor?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ example: { 'custom-class': { color: '#ff0000' } } })
  @IsOptional()
  @IsObject()
  customCss?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => LogoDto)
  logo?: LogoDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => FaviconDto)
  favicon?: FaviconDto;
}