// Types
export type ShareChannel = 'email' | 'slack' | 'teams' | 'copy';

export interface ShareOptions {
  channel: ShareChannel;
  recipients?: string[];
  subject?: string;
  message?: string;
  includeLink?: boolean;
  includeAttachment?: boolean;
  attachmentFormat?: 'pdf' | 'excel' | 'csv';
}

export interface ShareContent {
  title: string;
  description?: string;
  data?: any;
  url?: string;
  metadata?: Record<string, any>;
}

export interface SlackWebhookPayload {
  text: string;
  blocks?: Array<{
    type: string;
    text?: {
      type: string;
      text: string;
      emoji?: boolean;
    };
    elements?: any[];
    fields?: Array<{
      type: string;
      text: string;
    }>;
  }>;
  attachments?: Array<{
    color: string;
    fields: Array<{
      title: string;
      value: string;
      short: boolean;
    }>;
    footer?: string;
    ts?: number;
  }>;
}

// Share Service Class
export class ShareService {
  private static instance: ShareService;
  private slackWebhookUrl?: string;
  private emailServiceUrl?: string;
  
  private constructor() {
    // Initialize with environment variables or config
    this.slackWebhookUrl = process.env.REACT_APP_SLACK_WEBHOOK_URL;
    this.emailServiceUrl = process.env.REACT_APP_EMAIL_SERVICE_URL;
  }
  
  static getInstance(): ShareService {
    if (!ShareService.instance) {
      ShareService.instance = new ShareService();
    }
    return ShareService.instance;
  }
  
  // Main share method
  async share(content: ShareContent, options: ShareOptions): Promise<void> {
    switch (options.channel) {
      case 'email':
        await this.shareViaEmail(content, options);
        break;
      case 'slack':
        await this.shareViaSlack(content, options);
        break;
      case 'teams':
        await this.shareViaTeams(content, options);
        break;
      case 'copy':
        await this.copyToClipboard(content, options);
        break;
      default:
        throw new Error(`Unsupported share channel: ${options.channel}`);
    }
  }
  
  // Email sharing
  private async shareViaEmail(content: ShareContent, options: ShareOptions): Promise<void> {
    const { recipients = [], subject, message, includeAttachment, attachmentFormat } = options;
    
    // If no email service URL, use mailto fallback
    if (!this.emailServiceUrl) {
      this.openMailtoLink(content, recipients, subject, message);
      return;
    }
    
    // Prepare email payload
    const emailPayload = {
      to: recipients,
      subject: subject || `Shared: ${content.title}`,
      html: this.generateEmailHTML(content, message),
      attachments: includeAttachment ? [{
        filename: `${content.title.replace(/\s+/g, '_')}.${attachmentFormat || 'pdf'}`,
        content: await this.generateAttachment(content.data, attachmentFormat || 'pdf')
      }] : []
    };
    
    // Send via email service
    const response = await fetch(this.emailServiceUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.REACT_APP_EMAIL_API_KEY}`
      },
      body: JSON.stringify(emailPayload)
    });
    
    if (!response.ok) {
      throw new Error('Failed to send email');
    }
  }
  
  private openMailtoLink(
    content: ShareContent,
    recipients: string[],
    subject?: string,
    message?: string
  ): void {
    const emailSubject = encodeURIComponent(subject || `Shared: ${content.title}`);
    const emailBody = encodeURIComponent(
      `${message || 'I wanted to share this with you:'}\n\n` +
      `${content.title}\n` +
      `${content.description || ''}\n\n` +
      `${content.url ? `View online: ${content.url}` : ''}`
    );
    
    const mailtoLink = `mailto:${recipients.join(',')}?subject=${emailSubject}&body=${emailBody}`;
    window.open(mailtoLink, '_blank');
  }
  
  private generateEmailHTML(content: ShareContent, customMessage?: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #428bca; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 20px; border: 1px solid #dee2e6; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; padding: 10px 20px; background: #428bca; color: white; text-decoration: none; border-radius: 4px; margin-top: 15px; }
          .metadata { margin-top: 20px; padding: 15px; background: white; border-radius: 4px; }
          .metadata-item { margin-bottom: 10px; }
          .metadata-label { font-weight: bold; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>${content.title}</h2>
          </div>
          <div class="content">
            ${customMessage ? `<p>${customMessage}</p>` : ''}
            ${content.description ? `<p>${content.description}</p>` : ''}
            ${content.url ? `<a href="${content.url}" class="button">View Details</a>` : ''}
            ${content.metadata ? `
              <div class="metadata">
                <h3>Details:</h3>
                ${Object.entries(content.metadata).map(([key, value]) => `
                  <div class="metadata-item">
                    <span class="metadata-label">${key}:</span> ${value}
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      </body>
      </html>
    `;
  }
  
  // Slack sharing
  private async shareViaSlack(content: ShareContent, options: ShareOptions): Promise<void> {
    if (!this.slackWebhookUrl) {
      throw new Error('Slack webhook URL not configured');
    }
    
    const payload = this.generateSlackPayload(content, options);
    
    const response = await fetch(this.slackWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      throw new Error('Failed to send Slack message');
    }
  }
  
  private generateSlackPayload(content: ShareContent, options: ShareOptions): SlackWebhookPayload {
    const { message } = options;
    
    const blocks: any[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: content.title,
          emoji: true
        }
      }
    ];
    
    if (message || content.description) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: message || content.description || ''
        }
      });
    }
    
    if (content.metadata && Object.keys(content.metadata).length > 0) {
      blocks.push({
        type: 'section',
        fields: Object.entries(content.metadata).slice(0, 10).map(([key, value]) => ({
          type: 'mrkdwn',
          text: `*${key}:*\n${value}`
        }))
      });
    }
    
    if (content.url) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `<${content.url}|View Details>`
        }
      });
    }
    
    blocks.push({
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `Shared from ClaimIQ • ${new Date().toLocaleString()}`
        }
      ]
    });
    
    return {
      text: content.title,
      blocks
    };
  }
  
  // Microsoft Teams sharing
  private async shareViaTeams(content: ShareContent, options: ShareOptions): Promise<void> {
    // Teams sharing would typically use the Teams webhook or Graph API
    // For now, we'll use a similar approach to Slack
    const teamsWebhookUrl = process.env.REACT_APP_TEAMS_WEBHOOK_URL;
    
    if (!teamsWebhookUrl) {
      throw new Error('Teams webhook URL not configured');
    }
    
    const payload = {
      '@type': 'MessageCard',
      '@context': 'https://schema.org/extensions',
      'summary': content.title,
      'themeColor': '428bca',
      'sections': [
        {
          'activityTitle': content.title,
          'activitySubtitle': new Date().toLocaleString(),
          'text': options.message || content.description,
          'facts': content.metadata ? Object.entries(content.metadata).map(([key, value]) => ({
            'name': key,
            'value': String(value)
          })) : []
        }
      ],
      'potentialAction': content.url ? [
        {
          '@type': 'OpenUri',
          'name': 'View Details',
          'targets': [
            {
              'os': 'default',
              'uri': content.url
            }
          ]
        }
      ] : []
    };
    
    const response = await fetch(teamsWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      throw new Error('Failed to send Teams message');
    }
  }
  
  // Copy to clipboard
  private async copyToClipboard(content: ShareContent, options: ShareOptions): Promise<void> {
    const { message } = options;
    
    let textToCopy = `${content.title}\n`;
    
    if (message) {
      textToCopy += `\n${message}\n`;
    }
    
    if (content.description) {
      textToCopy += `\n${content.description}\n`;
    }
    
    if (content.metadata) {
      textToCopy += '\nDetails:\n';
      Object.entries(content.metadata).forEach(([key, value]) => {
        textToCopy += `${key}: ${value}\n`;
      });
    }
    
    if (content.url) {
      textToCopy += `\nView online: ${content.url}`;
    }
    
    await navigator.clipboard.writeText(textToCopy);
  }
  
  // Helper method to generate attachment
  private async generateAttachment(data: any, format: string): Promise<string> {
    // This would integrate with the export service to generate the attachment
    // For now, return a base64 encoded string placeholder
    return Buffer.from(JSON.stringify(data)).toString('base64');
  }
  
  // Specialized share methods
  async shareClaimData(
    claims: any[],
    channel: ShareChannel,
    options?: Partial<ShareOptions>
  ): Promise<void> {
    const content: ShareContent = {
      title: 'Claims Report',
      description: `${claims.length} claims shared from ClaimIQ`,
      metadata: {
        'Total Claims': claims.length,
        'Total Amount': `$${claims.reduce((sum, c) => sum + c.amount, 0).toFixed(2)}`,
        'Date Range': `${new Date(Math.min(...claims.map(c => new Date(c.date).getTime()))).toLocaleDateString()} - ${new Date().toLocaleDateString()}`
      },
      url: `${window.location.origin}/claims`
    };
    
    await this.share(content, {
      channel,
      subject: 'Claims Report from ClaimIQ',
      ...options
    });
  }
  
  async shareAnalyticsReport(
    metrics: Record<string, any>,
    channel: ShareChannel,
    options?: Partial<ShareOptions>
  ): Promise<void> {
    const content: ShareContent = {
      title: 'Analytics Report',
      description: 'Key performance metrics and insights',
      metadata: metrics,
      url: `${window.location.origin}/analytics`
    };
    
    await this.share(content, {
      channel,
      subject: 'Analytics Report from ClaimIQ',
      ...options
    });
  }
}

// Export singleton instance
export const shareService = ShareService.getInstance();

// Export utility functions
export const shareViaEmail = (content: ShareContent, options?: Partial<ShareOptions>) =>
  shareService.share(content, { channel: 'email', ...options });

export const shareViaSlack = (content: ShareContent, options?: Partial<ShareOptions>) =>
  shareService.share(content, { channel: 'slack', ...options });

export const shareViaTeams = (content: ShareContent, options?: Partial<ShareOptions>) =>
  shareService.share(content, { channel: 'teams', ...options });

export const copyShareLink = (content: ShareContent, options?: Partial<ShareOptions>) =>
  shareService.share(content, { channel: 'copy', ...options });