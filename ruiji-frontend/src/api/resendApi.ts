import { Resend } from 'resend';

// Initialize Resend with your API key
// NOTE: In production, this should be in backend, not frontend!
const RESEND_API_KEY = import.meta.env.VITE_RESEND_API_KEY || '';

// For testing only - in production, use backend API
export const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

export interface SendEmailWithResendPayload {
  from: string;
  to: string[];
  subject: string;
  html?: string;
  text?: string;
  attachments?: { filename: string; content: string }[];
}

export const resendApi = {
  // Send email using Resend
  sendEmail: async (payload: SendEmailWithResendPayload): Promise<{ id: string }> => {
    if (!resend) {
      throw new Error('Resend API key not configured. Please set VITE_RESEND_API_KEY in .env');
    }

    try {
      const response = await resend.emails.send({
        from: payload.from,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
        attachments: payload.attachments,
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      return { id: response.data?.id || '' };
    } catch (error: any) {
      console.error('Resend email error:', error);
      throw error;
    }
  },

  // Send test email
  sendTestEmail: async (to: string): Promise<{ id: string }> => {
    return resendApi.sendEmail({
      from: 'onboarding@resend.dev', // Default Resend test email
      to: [to],
      subject: 'Test Email from NetWatch',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #3b82f6;">Test Email</h1>
          <p>This is a test email sent from NetWatch Mailing System.</p>
          <p>If you received this email, the Resend integration is working correctly!</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
          <p style="color: #6b7280; font-size: 12px;">
            Sent by NetWatch - Network Management Dashboard
          </p>
        </div>
      `,
      text: 'This is a test email sent from NetWatch Mailing System.',
    });
  },
};
