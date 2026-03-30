import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PortalThemeDocument = PortalTheme & Document;

@Schema({ timestamps: true })
export class PortalTheme {
  @Prop({ required: true, default: 'default' })
  name: string;

  @Prop({ required: true, unique: true, default: 'main-theme' })
  themeKey: string;

  @Prop({ default: '#007bff' })
  primaryColor: string;

  @Prop({ default: '#28a745' })
  secondaryColor: string;

  @Prop({ default: '#ffffff' })
  backgroundColor: string;

  @Prop({ default: '#f8f9fa' })
  sidebarColor: string;

  @Prop({ default: '#343a40' })
  textColor: string;

  @Prop({ default: '#6c757d' })
  mutedTextColor: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDefault: boolean;

  @Prop({ type: Object, default: {} })
  customCss?: Record<string, any>;

  @Prop()
  createdBy: string; // User ID

  @Prop()
  updatedBy: string; // User ID

  @Prop({ type: Object, default: {} })
  logo?: {
    url?: string;
    alt?: string;
    width?: number;
    height?: number;
  };

  @Prop({ type: Object, default: {} })
  favicon?: {
    url?: string;
    type?: string;
  };
}

export const PortalThemeSchema = SchemaFactory.createForClass(PortalTheme);