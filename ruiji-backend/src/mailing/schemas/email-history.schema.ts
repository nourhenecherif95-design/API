import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EmailHistoryDocument = EmailHistory & Document;

@Schema({ timestamps: true })
export class EmailHistory {
  @Prop({ required: true })
  templateName: string;

  @Prop({ required: true })
  recipientEmail: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  body: string;

  @Prop({ required: true })
  sentBy: string; // User ID of the sender

  @Prop({ required: true })
  sentByEmail: string; // Email of the sender

  @Prop({ default: true })
  success: boolean;

  @Prop()
  errorMessage?: string;

  @Prop({ type: Object })
  variables?: Record<string, string>;

  @Prop({ default: 'single' })
  sendType: 'single' | 'bulk';

  @Prop()
  bulkJobId?: string; // For grouping bulk emails
}

export const EmailHistorySchema = SchemaFactory.createForClass(EmailHistory);