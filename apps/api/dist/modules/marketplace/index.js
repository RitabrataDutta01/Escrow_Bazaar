"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.marketplaceService = exports.MarketplaceService = void 0;
const database_1 = require("../../shared/infrastructure/database");
const server_1 = require("@trpc/server");
class MarketplaceService {
    /**
     * Create a new listing
     */
    async createListing(params) {
        return database_1.prisma.listing.create({
            data: {
                sellerId: params.sellerId,
                title: params.title,
                description: params.description,
                type: params.type,
                categoryId: params.categoryId,
                priceCents: params.priceCents,
                currency: params.currency,
                images: params.images || [],
                tags: params.tags || [],
                metadata: params.metadata || {},
                status: 'DRAFT',
            },
            include: {
                category: true,
                seller: {
                    select: { id: true, email: true, displayName: true, verificationTier: true },
                },
            },
        });
    }
    /**
     * Get listing by ID
     */
    async getListing(id) {
        return database_1.prisma.listing.findUnique({
            where: { id },
            include: {
                category: true,
                seller: {
                    select: { id: true, email: true, displayName: true, avatarUrl: true, verificationTier: true, createdAt: true },
                },
                reviews: {
                    take: 5,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        reviewer: { select: { id: true, displayName: true, avatarUrl: true } },
                    },
                },
                _count: { select: { reviews: true } },
            },
        });
    }
    /**
     * Update listing
     */
    async updateListing(listingId, sellerId, data) {
        const listing = await database_1.prisma.listing.findUnique({ where: { id: listingId } });
        if (!listing) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Listing not found' });
        }
        if (listing.sellerId !== sellerId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Not authorized to update this listing' });
        }
        return database_1.prisma.listing.update({
            where: { id: listingId },
            data,
            include: { category: true, seller: { select: { id: true, email: true, displayName: true, verificationTier: true } } },
        });
    }
    /**
     * Delete listing
     */
    async deleteListing(listingId, sellerId) {
        const listing = await database_1.prisma.listing.findUnique({ where: { id: listingId } });
        if (!listing) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Listing not found' });
        }
        if (listing.sellerId !== sellerId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Not authorized to delete this listing' });
        }
        return database_1.prisma.listing.delete({ where: { id: listingId } });
    }
    /**
     * Search and filter listings
     */
    async searchListings(filters) {
        const { query, categoryId, type, minPriceCents, maxPriceCents, sellerId, status = 'ACTIVE', sortBy = 'newest', page = 1, limit = 20, } = filters;
        const where = {
            status,
            ...(categoryId && { categoryId }),
            ...(type && { type }),
            ...(sellerId && { sellerId }),
            ...(query && {
                OR: [
                    { title: { contains: query, mode: 'insensitive' } },
                    { description: { contains: query, mode: 'insensitive' } },
                    { tags: { hasSome: query.split(' ') } },
                ],
            }),
            ...(minPriceCents !== undefined || maxPriceCents !== undefined) && {
                priceCents: {
                    ...(minPriceCents !== undefined && { gte: minPriceCents }),
                    ...(maxPriceCents !== undefined && { lte: maxPriceCents }),
                },
            },
        };
        const orderBy = (() => {
            switch (sortBy) {
                case 'oldest': return { createdAt: 'asc' };
                case 'price_asc': return { priceCents: 'asc' };
                case 'price_desc': return { priceCents: 'desc' };
                case 'popular': return { viewCount: 'desc' };
                default: return { createdAt: 'desc' };
            }
        })();
        const [items, total] = await Promise.all([
            database_1.prisma.listing.findMany({
                where,
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    category: true,
                    seller: {
                        select: { id: true, email: true, displayName: true, avatarUrl: true, verificationTier: true },
                    },
                },
            }),
            database_1.prisma.listing.count({ where }),
        ]);
        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    /**
     * Get featured/popular listings
     */
    async getFeaturedListings(limit = 10) {
        return database_1.prisma.listing.findMany({
            where: { status: 'ACTIVE', isFeatured: true },
            orderBy: { viewCount: 'desc' },
            take: limit,
            include: { category: true, seller: { select: { id: true, displayName: true, verificationTier: true } } },
        });
    }
    /**
     * Get listings by seller
     */
    async getSellerListings(sellerId, page = 1, limit = 20) {
        return this.searchListings({ sellerId, page, limit });
    }
    /**
     * Increment view count
     */
    async incrementViewCount(listingId) {
        return database_1.prisma.listing.update({
            where: { id: listingId },
            data: { viewCount: { increment: 1 } },
        });
    }
    /**
     * Create a review
     */
    async createReview(params) {
        // Verify deal exists and is completed
        const deal = await database_1.prisma.deal.findUnique({
            where: { id: params.dealId },
            include: { listing: true },
        });
        if (!deal) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Deal not found' });
        }
        if (deal.listingId !== params.listingId) {
            throw new server_1.TRPCError({ code: 'BAD_REQUEST', message: 'Deal does not belong to this listing' });
        }
        if (deal.state !== 'COMPLETED') {
            throw new server_1.TRPCError({ code: 'BAD_REQUEST', message: 'Can only review completed deals' });
        }
        if (deal.buyerId !== params.reviewerId && deal.sellerId !== params.reviewerId) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only deal participants can review' });
        }
        // Check if review already exists
        const existingReview = await database_1.prisma.review.findFirst({
            where: { listingId: params.listingId, reviewerId: params.reviewerId, dealId: params.dealId },
        });
        if (existingReview) {
            throw new server_1.TRPCError({ code: 'CONFLICT', message: 'Review already exists for this deal' });
        }
        const review = await database_1.prisma.review.create({
            data: {
                listingId: params.listingId,
                reviewerId: params.reviewerId,
                dealId: params.dealId,
                rating: params.rating,
                comment: params.comment,
            },
            include: {
                reviewer: { select: { id: true, displayName: true, avatarUrl: true } },
            },
        });
        // Update listing rating
        await this.updateListingRating(params.listingId);
        return review;
    }
    /**
     * Update listing rating aggregate
     */
    async updateListingRating(listingId) {
        const agg = await database_1.prisma.review.aggregate({
            where: { listingId },
            _avg: { rating: true },
            _count: { rating: true },
        });
        await database_1.prisma.listing.update({
            where: { id: listingId },
            data: {
                averageRating: agg._avg.rating || 0,
                reviewCount: agg._count.rating,
            },
        });
    }
    /**
     * Get reviews for a listing
     */
    async getListingReviews(listingId, page = 1, limit = 10) {
        const [items, total] = await Promise.all([
            database_1.prisma.review.findMany({
                where: { listingId },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                include: { reviewer: { select: { id: true, displayName: true, avatarUrl: true } } },
            }),
            database_1.prisma.review.count({ where: { listingId } }),
        ]);
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    /**
     * Get categories
     */
    async getCategories() {
        return database_1.prisma.category.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
            include: { _count: { select: { listings: { where: { status: 'ACTIVE' } } } } },
        });
    }
    /**
     * Create category (admin)
     */
    async createCategory(params) {
        return database_1.prisma.category.create({ data: params });
    }
    /**
     * Update category (admin)
     */
    async updateCategory(id, data) {
        return database_1.prisma.category.update({ where: { id }, data });
    }
    /**
     * Delete category (admin)
     */
    async deleteCategory(id) {
        return database_1.prisma.category.delete({ where: { id } });
    }
}
exports.MarketplaceService = MarketplaceService;
exports.marketplaceService = new MarketplaceService();
//# sourceMappingURL=index.js.map