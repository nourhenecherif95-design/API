import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PortalPageDocument = PortalPage & Document;

@Schema({ timestamps: true })
export class PortalPage {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true })
  content: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isPublic: boolean;

  @Prop({ type: Object, default: {} })
  metadata?: Record<string, any>;

  @Prop()
  createdBy: string; // User ID

  @Prop()
  updatedBy: string; // User ID

  @Prop()
  publishedAt?: Date;

  @Prop()
  tags?: string[];
}

export const PortalPageSchema = SchemaFactory.createForClass(PortalPage);