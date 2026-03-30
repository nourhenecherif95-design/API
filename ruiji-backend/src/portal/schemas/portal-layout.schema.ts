import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PortalLayoutDocument = PortalLayout & Document;

@Schema({ timestamps: true })
export class PortalLayout {
  @Prop({ required: true, unique: true, default: 'main-layout' })
  layoutKey: string;

  @Prop({ required: true, default: 'Main Layout' })
  name: string;

  @Prop({ type: Object, default: {} })
  header?: {
    showLogo?: boolean;
    showNavigation?: boolean;
    position?: 'top' | 'side' | 'bottom';
    backgroundColor?: string;
    textColor?: string;
  };

  @Prop({ type: Object, default: {} })
  sidebar?: {
    show?: boolean;
    position?: 'left' | 'right';
    width?: string;
    backgroundColor?: string;
    textColor?: string;
    collapsible?: boolean;
  };

  @Prop({ type: Object, default: {} })
  footer?: {
    show?: boolean;
    position?: 'fixed' | 'static';
    backgroundColor?: string;
    textColor?: string;
    showCopyright?: boolean;
  };

  @Prop({ type: Object, default: {} })
  grid?: {
    columns?: number;
    gap?: string;
    alignment?: 'left' | 'center' | 'right';
  };

  @Prop({ type: Object, default: {} })
  typography?: {
    fontFamily?: string;
    fontSize?: string;
    fontWeight?: string;
  };

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDefault: boolean;

  @Prop()
  createdBy: string; // User ID

  @Prop()
  updatedBy: string; // User ID

  @Prop({ type: Object, default: {} })
  customStyles?: Record<string, any>;
}

export const PortalLayoutSchema = SchemaFactory.createForClass(PortalLayout);