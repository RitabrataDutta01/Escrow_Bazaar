import { ListingStatus, ListingType } from '@escrow-pigeon/api/generated/prisma';
/**
 * MarketplaceService - Handles marketplace listings, search, categories, and reviews
 *
 * Importers: marketplace router, deals module (when creating deal from listing)
 * Affected API: tRPC procedures for listing CRUD, search, reviews, categories
 * Data schemas: Prisma models (Listing, Category, Review, Deal), Zod input validation
 */
export interface ListingFilters {
    query?: string;
    categoryId?: string;
    type?: ListingType;
    minPriceCents?: number;
    maxPriceCents?: number;
    sellerId?: string;
    status?: ListingStatus;
    sortBy?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'popular';
    page?: number;
    limit?: number;
}
export interface PaginatedListings {
    items: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class MarketplaceService {
    /**
     * Create a new listing
     */
    createListing(params: {
        sellerId: string;
        title: string;
        description: string;
        type: ListingType;
        categoryId: string;
        priceCents: number;
        currency: string;
        images?: string[];
        tags?: string[];
        metadata?: Record<string, any>;
    }): Promise<any>;
    /**
     * Get listing by ID
     */
    getListing(id: string): Promise<any>;
    /**
     * Update listing
     */
    updateListing(listingId: string, sellerId: string, data: {
        title?: string;
        description?: string;
        priceCents?: number;
        currency?: string;
        images?: string[];
        tags?: string[];
        metadata?: Record<string, any>;
        status?: ListingStatus;
    }): Promise<any>;
    /**
     * Delete listing
     */
    deleteListing(listingId: string, sellerId: string): Promise<any>;
    /**
     * Search and filter listings
     */
    searchListings(filters: ListingFilters): Promise<PaginatedListings>;
    /**
     * Get featured/popular listings
     */
    getFeaturedListings(limit?: number): Promise<any>;
    /**
     * Get listings by seller
     */
    getSellerListings(sellerId: string, page?: number, limit?: number): Promise<PaginatedListings>;
    /**
     * Increment view count
     */
    incrementViewCount(listingId: string): Promise<any>;
    /**
     * Create a review
     */
    createReview(params: {
        listingId: string;
        reviewerId: string;
        dealId: string;
        rating: number;
        comment?: string;
    }): Promise<any>;
    /**
     * Update listing rating aggregate
     */
    private updateListingRating;
    /**
     * Get reviews for a listing
     */
    getListingReviews(listingId: string, page?: number, limit?: number): Promise<{
        items: any;
        total: any;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    /**
     * Get categories
     */
    getCategories(): Promise<any>;
    /**
     * Create category (admin)
     */
    createCategory(params: {
        name: string;
        slug: string;
        description?: string;
        icon?: string;
        parentId?: string;
        sortOrder?: number;
    }): Promise<any>;
    /**
     * Update category (admin)
     */
    updateCategory(id: string, data: Partial<{
        name: string;
        slug: string;
        description: string;
        icon: string;
        parentId: string;
        sortOrder: number;
        isActive: boolean;
    }>): Promise<any>;
    /**
     * Delete category (admin)
     */
    deleteCategory(id: string): Promise<any>;
}
export declare const marketplaceService: MarketplaceService;
//# sourceMappingURL=index.d.ts.map