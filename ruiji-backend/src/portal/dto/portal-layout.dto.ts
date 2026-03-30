import { IsString, IsBoolean, IsOptional, IsObject, IsEnum, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class HeaderConfigDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  showLogo?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  showNavigation?: boolean;

  @ApiPropertyOptional({ example: 'top', enum: ['top', 'side', 'bottom'] })
  @IsOptional()
  @IsEnum(['top', 'side', 'bottom'])
  position?: 'top' | 'side' | 'bottom';

  @ApiPropertyOptional({ example: '#ffffff' })
  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @ApiPropertyOptional({ example: '#000000' })
  @IsOptional()
  @IsString()
  textColor?: string;
}

class SidebarConfigDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  show?: boolean;

  @ApiPropertyOptional({ example: 'left', enum: ['left', 'right'] })
  @IsOptional()
  @IsEnum(['left', 'right'])
  position?: 'left' | 'right';

  @ApiPropertyOptional({ example: '250px' })
  @IsOptional()
  @IsString()
  width?: string;

  @ApiPropertyOptional({ example: '#f8f9fa' })
  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @ApiPropertyOptional({ example: '#343a40' })
  @IsOptional()
  @IsString()
  textColor?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  collapsible?: boolean;
}

class FooterConfigDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  show?: boolean;

  @ApiPropertyOptional({ example: 'fixed', enum: ['fixed', 'static'] })
  @IsOptional()
  @IsEnum(['fixed', 'static'])
  position?: 'fixed' | 'static';

  @ApiPropertyOptional({ example: '#343a40' })
  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @ApiPropertyOptional({ example: '#ffffff' })
  @IsOptional()
  @IsString()
  textColor?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  showCopyright?: boolean;
}

class GridConfigDto {
  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @IsNumber()
  columns?: number;

  @ApiPropertyOptional({ example: '1rem' })
  @IsOptional()
  @IsString()
  gap?: string;

  @ApiPropertyOptional({ example: 'left', enum: ['left', 'center', 'right'] })
  @IsOptional()
  @IsEnum(['left', 'center', 'right'])
  alignment?: 'left' | 'center' | 'right';
}

class TypographyConfigDto {
  @ApiPropertyOptional({ example: 'Arial, sans-serif' })
  @IsOptional()
  @IsString()
  fontFamily?: string;

  @ApiPropertyOptional({ example: '16px' })
  @IsOptional()
  @IsString()
  fontSize?: string;

  @ApiPropertyOptional({ example: 'normal' })
  @IsOptional()
  @IsString()
  fontWeight?: string;
}

export class UpdatePortalLayoutDto {
  @ApiPropertyOptional({ example: 'Corporate Layout' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => HeaderConfigDto)
  header?: HeaderConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => SidebarConfigDto)
  sidebar?: SidebarConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => FooterConfigDto)
  footer?: FooterConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => GridConfigDto)
  grid?: GridConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => TypographyConfigDto)
  typography?: TypographyConfigDto;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ example: { customClass: { color: 'red' } } })
  @IsOptional()
  @IsObject()
  customStyles?: Record<string, any>;
}

export class CreatePortalLayoutDto {
  @ApiProperty({ example: 'Corporate Layout' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'corporate-layout' })
  @IsString()
  layoutKey: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => HeaderConfigDto)
  header?: HeaderConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => SidebarConfigDto)
  sidebar?: SidebarConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => FooterConfigDto)
  footer?: FooterConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => GridConfigDto)
  grid?: GridConfigDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => TypographyConfigDto)
  typography?: TypographyConfigDto;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ example: { customClass: { color: 'red' } } })
  @IsOptional()
  @IsObject()
  customStyles?: Record<string, any>;
}