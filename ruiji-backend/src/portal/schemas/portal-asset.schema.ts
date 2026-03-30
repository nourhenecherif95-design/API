import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PortalAssetDocument = PortalAsset & Document;

@Schema({ timestamps: true })
export class PortalAsset {
  @Prop({ required: true })
  filename: string;

  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  size: number;

  @Prop({ required: true })
  path: string;

  @Prop({ required: true })
  url: string;

  @Prop({ default: 'image' })
  type: 'image' | 'document' | 'video' | 'other';

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  altText?: string;

  @Prop()
  description?: string;

  @Prop()
  tags?: string[];

  @Prop()
  uploadedBy: string; // User ID

  @Prop({ default: 'public' })
  accessLevel: 'public' | 'private' | 'admin';
}

export const PortalAssetSchema = SchemaFactory.createForClass(PortalAsset);