import Stripe from 'stripe';
/**
 * PaymentService - Handles all Stripe Connect payment operations for escrow
 *
 * Importers: payments router, deals module, webhook handler
 * Stripe API: PaymentIntents, Connect Accounts, Webhooks, Transfers, Refunds
 * Prisma models: Payment, StripeAccount, Deal, DealTimeline
 */
export declare class PaymentService {
    private stripe;
    constructor();
    /**
     * Create a Stripe Connect account for a user (seller)
     */
    createConnectAccount(userId: string, email: string, country?: string): Promise<Stripe.Account>;
    /**
     * Create an account link for onboarding
     */
    createAccountLink(accountId: string, refreshUrl: string, returnUrl: string): Promise<Stripe.AccountLink>;
    /**
     * Get Connect account status
     */
    getAccountStatus(userId: string): Promise<{
        account: Stripe.Account | null;
        onboardingComplete: boolean;
        chargesEnabled: boolean;
        payoutsEnabled: boolean;
    }>;
    /**
     * Create a PaymentIntent for escrow (manual capture = funds held)
     */
    createPaymentIntent(params: {
        dealId: string;
        amountCents: number;
        currency: string;
        buyerId: string;
        sellerId: string;
        applicationFeePercent: number;
        metadata?: Record<string, string>;
    }): Promise<Stripe.PaymentIntent>;
    /**
     * Confirm a PaymentIntent (buyer completes payment)
     */
    confirmPaymentIntent(paymentIntentId: string, paymentMethodId: string): Promise<Stripe.PaymentIntent>;
    /**
     * Capture funds (move from authorized to captured - release to seller)
     */
    capturePayment(paymentIntentId: string, amountCents?: number): Promise<Stripe.PaymentIntent>;
    /**
     * Cancel a PaymentIntent (refund to buyer)
     */
    cancelPayment(paymentIntentId: string): Promise<Stripe.PaymentIntent>;
    /**
     * Create a refund
     */
    createRefund(params: {
        paymentIntentId: string;
        amountCents?: number;
        reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
        metadata?: Record<string, string>;
    }): Promise<Stripe.Refund>;
    /**
     * Handle Stripe webhook events
     */
    handleWebhook(event: Stripe.Event): Promise<void>;
    private handlePaymentSucceeded;
    private handlePaymentFailed;
    private handlePaymentCanceled;
    private handleChargeRefunded;
    private handleAccountUpdated;
    private handleTransferCreated;
    private handleTransferFailed;
    /**
     * Get payment by deal ID
     */
    getPaymentByDeal(dealId: string): Promise<any>;
    /**
     * Release funds to seller (called when buyer accepts delivery)
     */
    releaseFunds(dealId: string): Promise<void>;
    /**
     * Initiate dispute refund (called when dispute resolved in buyer's favor)
     */
    disputeRefund(dealId: string, amountCents?: number): Promise<void>;
    /**
     * Create Express Dashboard link for seller
     */
    createDashboardLink(accountId: string): Promise<string>;
}
export declare const paymentService: PaymentService;
//# sourceMappingURL=index.d.ts.map