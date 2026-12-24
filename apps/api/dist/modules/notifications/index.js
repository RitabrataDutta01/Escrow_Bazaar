"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsService = exports.NotificationsService = void 0;
const database_1 = require("../../shared/infrastructure/database");
const schema_1 = require("../../config/schema");
const resend_1 = require("resend");
class NotificationsService {
    resend = null;
    constructor() {
        const config = (0, schema_1.getConfig)();
        if (config.email.apiKey) {
            this.resend = new resend_1.Resend(config.email.apiKey);
        }
    }
    /**
     * Send a notification to a user
     */
    async send(params) {
        const preferences = await this.getPreferences(params.userId);
        // Default to all channels if not specified
        const channels = params.channels || ['EMAIL', 'IN_APP'];
        const notifications = [];
        for (const channel of channels) {
            const shouldSend = this.shouldSend(channel, preferences);
            if (!shouldSend)
                continue;
            const notification = await database_1.prisma.notification.create({
                data: {
                    userId: params.userId,
                    type: params.type,
                    channel,
                    title: params.title,
                    body: params.body,
                    data: params.data || {},
                    priority: params.priority || 'normal',
                    status: 'PENDING',
                },
            });
            notifications.push(notification);
            // Process based on channel
            if (channel === 'EMAIL') {
                await this.sendEmail(notification);
            }
            else if (channel === 'IN_APP') {
                await this.sendInApp(notification);
            }
            else if (channel === 'PUSH') {
                await this.sendPush(notification);
            }
        }
        return notifications;
    }
    /**
     * Send email notification
     */
    async sendEmail(notification) {
        if (!this.resend) {
            await database_1.prisma.notification.update({
                where: { id: notification.id },
                data: { status: 'FAILED', error: 'Email service not configured' },
            });
            return;
        }
        try {
            const user = await database_1.prisma.user.findUnique({
                where: { id: notification.userId },
                select: { email: true, displayName: true },
            });
            if (!user?.email) {
                throw new Error('User has no email');
            }
            const config = (0, schema_1.getConfig)();
            await this.resend.emails.send({
                from: config.email.from,
                to: user.email,
                subject: notification.title,
                html: this.renderEmailTemplate(notification, user.displayName),
            });
            await database_1.prisma.notification.update({
                where: { id: notification.id },
                data: { status: 'SENT', sentAt: new Date() },
            });
        }
        catch (error) {
            await database_1.prisma.notification.update({
                where: { id: notification.id },
                data: { status: 'FAILED', error: error.message },
            });
        }
    }
    /**
     * Send in-app notification
     */
    async sendInApp(notification) {
        // In-app notifications are just stored in DB and fetched via API
        await database_1.prisma.notification.update({
            where: { id: notification.id },
            data: { status: 'SENT', sentAt: new Date() },
        });
    }
    /**
     * Send push notification (placeholder for future implementation)
     */
    async sendPush(notification) {
        // Would integrate with Firebase, OneSignal, or similar
        await database_1.prisma.notification.update({
            where: { id: notification.id },
            data: { status: 'SENT', sentAt: new Date() },
        });
    }
    /**
     * Check if notification should be sent based on preferences
     */
    shouldSend(channel, preferences) {
        switch (channel) {
            case 'EMAIL':
                return preferences.email;
            case 'IN_APP':
                return preferences.inApp;
            case 'PUSH':
                return preferences.push;
            default:
                return true;
        }
    }
    /**
     * Get user notification preferences
     */
    async getPreferences(userId) {
        const prefs = await database_1.prisma.notificationPreference.findUnique({
            where: { userId },
        });
        if (!prefs) {
            // Return defaults
            return { email: true, inApp: true, push: true };
        }
        return {
            email: prefs.emailEnabled,
            inApp: prefs.inAppEnabled,
            push: prefs.pushEnabled,
        };
    }
    /**
     * Update user notification preferences
     */
    async updatePreferences(userId, preferences) {
        return database_1.prisma.notificationPreference.upsert({
            where: { userId },
            create: {
                userId,
                emailEnabled: preferences.email ?? true,
                inAppEnabled: preferences.inApp ?? true,
                pushEnabled: preferences.push ?? true,
            },
            update: {
                emailEnabled: preferences.email,
                inAppEnabled: preferences.inApp,
                pushEnabled: preferences.push,
            },
        });
    }
    /**
     * Get user notifications with pagination
     */
    async getNotifications(userId, page = 1, limit = 20, unreadOnly = false) {
        const where = {
            userId,
            ...(unreadOnly && { readAt: null }),
        };
        const [items, total, unreadCount] = await Promise.all([
            database_1.prisma.notification.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.notification.count({ where }),
            database_1.prisma.notification.count({ where: { userId, readAt: null } }),
        ]);
        return { items, total, page, limit, totalPages: Math.ceil(total / limit), unreadCount };
    }
    /**
     * Mark notification as read
     */
    async markAsRead(userId, notificationId) {
        return database_1.prisma.notification.update({
            where: { id: notificationId, userId },
            data: { readAt: new Date() },
        });
    }
    /**
     * Mark all notifications as read
     */
    async markAllAsRead(userId) {
        return database_1.prisma.notification.updateMany({
            where: { userId, readAt: null },
            data: { readAt: new Date() },
        });
    }
    /**
     * Delete notification
     */
    async deleteNotification(userId, notificationId) {
        return database_1.prisma.notification.delete({
            where: { id: notificationId, userId },
        });
    }
    /**
     * Render email template
     */
    renderEmailTemplate(notification, displayName) {
        return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f8f9fa; border-radius: 8px; padding: 24px;">
    <h1 style="color: #1a1a2e; margin-top: 0;">${notification.title}</h1>
    <p>Hi ${displayName || 'there'},</p>
    <p>${notification.body}</p>
    ${notification.data?.actionUrl ? `
      <p style="text-align: center; margin: 24px 0;">
        <a href="${notification.data.actionUrl}" style="background: #3b82f6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block;">
          View Details
        </a>
      </p>
    ` : ''}
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
    <p style="font-size: 12px; color: #6b7280;">
      You received this email because you have notifications enabled for your Escrow Pigeon account.
      <br>If you no longer wish to receive these emails, you can <a href="${(0, schema_1.getConfig)().appUrl}/settings/notifications">update your preferences</a>.
    </p>
  </div>
</body>
</html>
    `.trim();
    }
    /**
     * Convenience methods for common notification types
     */
    async notifyDealCreated(userId, dealId, dealTitle) {
        return this.send({
            userId,
            type: 'DEAL_CREATED',
            title: 'New Deal Created',
            body: `Your deal "${dealTitle}" has been created and is awaiting acceptance.`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
        });
    }
    async notifyDealInvited(userId, dealId, dealTitle, inviterName) {
        return this.send({
            userId,
            type: 'DEAL_INVITED',
            title: 'Deal Invitation',
            body: `${inviterName} invited you to join the deal "${dealTitle}".`,
            data: { dealId, actionUrl: `/deal/${dealId}?token=...` },
            priority: 'high',
        });
    }
    async notifyDealAccepted(userId, dealId, dealTitle) {
        return this.send({
            userId,
            type: 'DEAL_ACCEPTED',
            title: 'Deal Accepted',
            body: `The deal "${dealTitle}" has been accepted by both parties. Ready for payment.`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
        });
    }
    async notifyPaymentRequired(userId, dealId, dealTitle, amount) {
        return this.send({
            userId,
            type: 'PAYMENT_REQUIRED',
            title: 'Payment Required',
            body: `Payment of ${amount} is required for deal "${dealTitle}".`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
            priority: 'high',
        });
    }
    async notifyPaymentReceived(userId, dealId, dealTitle, amount) {
        return this.send({
            userId,
            type: 'PAYMENT_RECEIVED',
            title: 'Payment Received',
            body: `Payment of ${amount} has been received for deal "${dealTitle}". Funds are held in escrow.`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
        });
    }
    async notifyFundsReleased(userId, dealId, dealTitle, amount) {
        return this.send({
            userId,
            type: 'FUNDS_RELEASED',
            title: 'Funds Released',
            body: `Funds of ${amount} have been released to you for deal "${dealTitle}".`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
        });
    }
    async notifyDeliverySubmitted(userId, dealId, dealTitle) {
        return this.send({
            userId,
            type: 'DELIVERY_SUBMITTED',
            title: 'Delivery Submitted',
            body: `The seller has submitted delivery for deal "${dealTitle}". Please review and accept.`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
            priority: 'high',
        });
    }
    async notifyDisputeOpened(userId, dealId, dealTitle) {
        return this.send({
            userId,
            type: 'DISPUTE_OPENED',
            title: 'Dispute Opened',
            body: `A dispute has been opened for deal "${dealTitle}". Please review and respond.`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
            priority: 'high',
        });
    }
    async notifyDisputeResolved(userId, dealId, dealTitle, resolution) {
        return this.send({
            userId,
            type: 'DISPUTE_RESOLVED',
            title: 'Dispute Resolved',
            body: `The dispute for deal "${dealTitle}" has been resolved: ${resolution}.`,
            data: { dealId, actionUrl: `/deal/${dealId}` },
        });
    }
    async notifyReviewReceived(userId, listingId, rating) {
        return this.send({
            userId,
            type: 'REVIEW_RECEIVED',
            title: 'New Review',
            body: `You received a ${rating}-star review on your listing.`,
            data: { listingId, actionUrl: `/listing/${listingId}` },
        });
    }
}
exports.NotificationsService = NotificationsService;
exports.notificationsService = new NotificationsService();
//# sourceMappingURL=index.js.map