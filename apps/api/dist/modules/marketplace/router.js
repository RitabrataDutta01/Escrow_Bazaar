"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.marketplaceRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../../shared/api/trpc");
const index_1 = require("./index");
const prisma_1 = require("@escrow-pigeon/api/generated/prisma");
/**
 * marketplaceRouter - tRPC procedures for marketplace listings, search, categories, and reviews
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC procedures for listing CRUD, search, reviews, categories (public + protected + admin)
 * Data schemas: Zod input validation, Prisma models (Listing, Category, Review)
 */
exports.marketplaceRouter = (0, trpc_1.router)({
    /**
     * Get all categories
     */
    getCategories: trpc_1.publicProcedure.query(async () => {
        return index_1.marketplaceService.getCategories();
    }),
    /**
     * Get featured listings
     */
    getFeatured: trpc_1.publicProcedure
        .input(zod_1.z.object({ limit: zod_1.z.number().min(1).max(50).default(10) }))
        .query(async ({ input }) => {
        return index_1.marketplaceService.getFeaturedListings(input.limit);
    }),
    /**
     * Search listings
     */
    search: trpc_1.publicProcedure
        .input(zod_1.z.object({
        query: zod_1.z.string().optional(),
        categoryId: zod_1.z.string().optional(),
        type: zod_1.z.nativeEnum(prisma_1.ListingType).optional(),
        minPriceCents: zod_1.z.number().min(0).optional(),
        maxPriceCents: zod_1.z.number().min(0).optional(),
        sellerId: zod_1.z.string().optional(),
        status: zod_1.z.nativeEnum(prisma_1.ListingStatus).default('ACTIVE'),
        sortBy: zod_1.z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'popular']).default('newest'),
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(20),
    }))
        .query(async ({ input }) => {
        return index_1.marketplaceService.searchListings(input);
    }),
    /**
     * Get listing by ID (increments view count)
     */
    getListing: trpc_1.publicProcedure
        .input(zod_1.z.object({ id: zod_1.z.string().cuid() }))
        .query(async ({ ctx, input }) => {
        const listing = await index_1.marketplaceService.getListing(input.id);
        if (!listing) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Listing not found' });
        }
        // Increment view count (fire and forget)
        index_1.marketplaceService.incrementViewCount(input.id).catch(console.error);
        return listing;
    }),
    /**
     * Create a new listing
     */
    createListing: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        title: zod_1.z.string().min(3).max(200),
        description: zod_1.z.string().min(10).max(10000),
        type: zod_1.z.nativeEnum(prisma_1.ListingType),
        categoryId: zod_1.z.string().cuid(),
        priceCents: zod_1.z.number().min(1).max(100000000),
        currency: zod_1.z.string().length(3).default('USD'),
        images: zod_1.z.array(zod_1.z.string().url()).max(10).default([]),
        tags: zod_1.z.array(zod_1.z.string().max(30)).max(20).default([]),
        metadata: zod_1.z.record(zod_1.z.any()).max(20).default({}),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.marketplaceService.createListing({ ...input, sellerId: user.id });
    }),
    /**
     * Update a listing
     */
    updateListing: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        id: zod_1.z.string().cuid(),
        title: zod_1.z.string().min(3).max(200).optional(),
        description: zod_1.z.string().min(10).max(10000).optional(),
        priceCents: zod_1.z.number().min(1).max(100000000).optional(),
        currency: zod_1.z.string().length(3).optional(),
        images: zod_1.z.array(zod_1.z.string().url()).max(10).optional(),
        tags: zod_1.z.array(zod_1.z.string().max(30)).max(20).optional(),
        metadata: zod_1.z.record(zod_1.z.any()).max(20).optional(),
        status: zod_1.z.nativeEnum(prisma_1.ListingStatus).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const { id, ...data } = input;
        return index_1.marketplaceService.updateListing(id, user.id, data);
    }),
    /**
     * Delete a listing
     */
    deleteListing: trpc_1.protectedProcedure
        .input(zod_1.z.object({ id: zod_1.z.string().cuid() }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.marketplaceService.deleteListing(input.id, user.id);
    }),
    /**
     * Get my listings
     */
    getMyListings: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(20),
    }))
        .query(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.marketplaceService.getSellerListings(user.id, input.page, input.limit);
    }),
    /**
     * Get seller listings (public)
     */
    getSellerListings: trpc_1.publicProcedure
        .input(zod_1.z.object({
        sellerId: zod_1.z.string().cuid(),
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(20),
    }))
        .query(async ({ input }) => {
        return index_1.marketplaceService.getSellerListings(input.sellerId, input.page, input.limit);
    }),
    /**
     * Create a review
     */
    createReview: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        listingId: zod_1.z.string().cuid(),
        dealId: zod_1.z.string().cuid(),
        rating: zod_1.z.number().min(1).max(5),
        comment: zod_1.z.string().max(2000).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.marketplaceService.createReview({ ...input, reviewerId: user.id });
    }),
    /**
     * Get reviews for a listing
     */
    getReviews: trpc_1.publicProcedure
        .input(zod_1.z.object({
        listingId: zod_1.z.string().cuid(),
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(50).default(10),
    }))
        .query(async ({ input }) => {
        return index_1.marketplaceService.getListingReviews(input.listingId, input.page, input.limit);
    }),
    // ============================================================================
    // Admin Procedures
    // ============================================================================
    /**
     * Admin: Create category
     */
    createCategory: trpc_1.adminProcedure
        .input(zod_1.z.object({
        name: zod_1.z.string().min(1).max(100),
        slug: zod_1.z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
        description: zod_1.z.string().max(500).optional(),
        icon: zod_1.z.string().optional(),
        parentId: zod_1.z.string().cuid().optional(),
        sortOrder: zod_1.z.number().default(0),
    }))
        .mutation(async ({ input }) => {
        return index_1.marketplaceService.createCategory(input);
    }),
    /**
     * Admin: Update category
     */
    updateCategory: trpc_1.adminProcedure
        .input(zod_1.z.object({
        id: zod_1.z.string().cuid(),
        name: zod_1.z.string().min(1).max(100).optional(),
        slug: zod_1.z.string().min(1).max(100).optional(),
        description: zod_1.z.string().max(500).optional(),
        icon: zod_1.z.string().optional(),
        parentId: zod_1.z.string().cuid().optional(),
        sortOrder: zod_1.z.number().optional(),
        isActive: zod_1.z.boolean().optional(),
    }))
        .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return index_1.marketplaceService.updateCategory(id, data);
    }),
    /**
     * Admin: Delete category
     */
    deleteCategory: trpc_1.adminProcedure
        .input(zod_1.z.object({ id: zod_1.z.string().cuid() }))
        .mutation(async ({ input }) => {
        return index_1.marketplaceService.deleteCategory(input.id);
    }),
});
//# sourceMappingURL=router.js.map