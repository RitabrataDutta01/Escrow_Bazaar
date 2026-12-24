"use strict";
/**
 * Root tRPC Router
 * Combines all module routers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = void 0;
const middleware_1 = require("./middleware");
const router_1 = require("../../modules/auth/router");
const router_2 = require("../../modules/users/router");
const router_3 = require("../../modules/deals/router");
const router_4 = require("../../modules/payments/router");
const router_5 = require("../../modules/marketplace/router");
const router_6 = require("../../modules/disputes/router");
const router_7 = require("../../modules/admin/router");
const router_8 = require("../../modules/notifications/router");
// ============================================================================
// Root Router
// ============================================================================
exports.appRouter = (0, middleware_1.router)({
    auth: router_1.authRouter,
    user: router_2.userRouter,
    deals: router_3.dealsRouter,
    payments: router_4.paymentsRouter,
    marketplace: router_5.marketplaceRouter,
    disputes: router_6.disputesRouter,
    admin: router_7.adminRouter,
    notifications: router_8.notificationsRouter,
});
//# sourceMappingURL=router.js.map