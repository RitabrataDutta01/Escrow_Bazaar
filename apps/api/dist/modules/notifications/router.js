"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../../shared/api/trpc");
const index_1 = require("./index");
/**
 * notificationsRouter - tRPC procedures for notification management
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC procedures for notification inbox, preferences, read status
 * Data schemas: Zod input validation, Prisma models (Notification, NotificationPreference)
 */
exports.notificationsRouter = (0, trpc_1.router)({
    /**
     * Get user notifications
     */
    getNotifications: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(20),
        unreadOnly: zod_1.z.boolean().default(false),
    }))
        .query(async ({ ctx, input }) => {
        return index_1.notificationsService.getNotifications(ctx.session.user.id, input.page, input.limit, input.unreadOnly);
    }),
    /**
     * Get unread notification count
     */
    getUnreadCount: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        const result = await index_1.notificationsService.getNotifications(ctx.session.user.id, 1, 1, true);
        return { count: result.unreadCount };
    }),
    /**
     * Mark notification as read
     */
    markAsRead: trpc_1.protectedProcedure
        .input(zod_1.z.object({ notificationId: zod_1.z.string().cuid() }))
        .mutation(async ({ ctx, input }) => {
        return index_1.notificationsService.markAsRead(ctx.session.user.id, input.notificationId);
    }),
    /**
     * Mark all notifications as read
     */
    markAllAsRead: trpc_1.protectedProcedure.mutation(async ({ ctx }) => {
        return index_1.notificationsService.markAllAsRead(ctx.session.user.id);
    }),
    /**
     * Delete notification
     */
    deleteNotification: trpc_1.protectedProcedure
        .input(zod_1.z.object({ notificationId: zod_1.z.string().cuid() }))
        .mutation(async ({ ctx, input }) => {
        return index_1.notificationsService.deleteNotification(ctx.session.user.id, input.notificationId);
    }),
    /**
     * Get notification preferences
     */
    getPreferences: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        return index_1.notificationsService.getPreferences(ctx.session.user.id);
    }),
    /**
     * Update notification preferences
     */
    updatePreferences: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        email: zod_1.z.boolean().optional(),
        inApp: zod_1.z.boolean().optional(),
        push: zod_1.z.boolean().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        return index_1.notificationsService.updatePreferences(ctx.session.user.id, input);
    }),
});
//# sourceMappingURL=router.js.map