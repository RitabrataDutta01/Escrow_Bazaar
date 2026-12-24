import { NotificationType, NotificationChannel } from '@escrow-pigeon/api/generated/prisma';
/**
 * NotificationsService - Handles email, in-app, and push notifications
 *
 * Importers: deals module, payments module, disputes module, marketplace module
 * Affected API: tRPC procedures for notification preferences, inbox, sending
 * Data schemas: Prisma models (Notification, NotificationPreference), Resend API for email
 */
export interface NotificationPreferences {
    email: boolean;
    inApp: boolean;
    push: boolean;
}
export interface SendNotificationParams {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    data?: Record<string, any>;
    channels?: NotificationChannel[];
    priority?: 'low' | 'normal' | 'high';
}
export declare class NotificationsService {
    private resend;
    constructor();
    /**
     * Send a notification to a user
     */
    send(params: SendNotificationParams): Promise<any[]>;
    /**
     * Send email notification
     */
    private sendEmail;
    /**
     * Send in-app notification
     */
    private sendInApp;
    /**
     * Send push notification (placeholder for future implementation)
     */
    private sendPush;
    /**
     * Check if notification should be sent based on preferences
     */
    private shouldSend;
    /**
     * Get user notification preferences
     */
    getPreferences(userId: string): Promise<NotificationPreferences>;
    /**
     * Update user notification preferences
     */
    updatePreferences(userId: string, preferences: Partial<NotificationPreferences>): Promise<any>;
    /**
     * Get user notifications with pagination
     */
    getNotifications(userId: string, page?: number, limit?: number, unreadOnly?: boolean): Promise<{
        items: any;
        total: any;
        page: number;
        limit: number;
        totalPages: number;
        unreadCount: any;
    }>;
    /**
     * Mark notification as read
     */
    markAsRead(userId: string, notificationId: string): Promise<any>;
    /**
     * Mark all notifications as read
     */
    markAllAsRead(userId: string): Promise<any>;
    /**
     * Delete notification
     */
    deleteNotification(userId: string, notificationId: string): Promise<any>;
    /**
     * Render email template
     */
    private renderEmailTemplate;
    /**
     * Convenience methods for common notification types
     */
    notifyDealCreated(userId: string, dealId: string, dealTitle: string): Promise<any[]>;
    notifyDealInvited(userId: string, dealId: string, dealTitle: string, inviterName: string): Promise<any[]>;
    notifyDealAccepted(userId: string, dealId: string, dealTitle: string): Promise<any[]>;
    notifyPaymentRequired(userId: string, dealId: string, dealTitle: string, amount: string): Promise<any[]>;
    notifyPaymentReceived(userId: string, dealId: string, dealTitle: string, amount: string): Promise<any[]>;
    notifyFundsReleased(userId: string, dealId: string, dealTitle: string, amount: string): Promise<any[]>;
    notifyDeliverySubmitted(userId: string, dealId: string, dealTitle: string): Promise<any[]>;
    notifyDisputeOpened(userId: string, dealId: string, dealTitle: string): Promise<any[]>;
    notifyDisputeResolved(userId: string, dealId: string, dealTitle: string, resolution: string): Promise<any[]>;
    notifyReviewReceived(userId: string, listingId: string, rating: number): Promise<any[]>;
}
export declare const notificationsService: NotificationsService;
//# sourceMappingURL=index.d.ts.map