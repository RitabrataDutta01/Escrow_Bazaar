import { z } from 'zod';
/**
 * marketplaceRouter - tRPC procedures for marketplace listings, search, categories, and reviews
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC procedures for listing CRUD, search, reviews, categories (public + protected + admin)
 * Data schemas: Zod input validation, Prisma models (Listing, Category, Review)
 */
export declare const marketplaceRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: any;
    meta: object;
    errorShape: {
        data: {
            zodError: z.core.$ZodFlattenedError<unknown, string> | null;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: true;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    /**
     * Get all categories
     */
    getCategories: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get featured listings
     */
    getFeatured: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            limit?: number | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Search listings
     */
    search: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            query?: string | undefined;
            categoryId?: string | undefined;
            type?: any;
            minPriceCents?: number | undefined;
            maxPriceCents?: number | undefined;
            sellerId?: string | undefined;
            status?: any;
            sortBy?: "newest" | "oldest" | "price_asc" | "price_desc" | "popular" | undefined;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: import("./index").PaginatedListings;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get listing by ID (increments view count)
     */
    getListing: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Create a new listing
     */
    createListing: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            [x: string]: any;
            title: string;
            description: string;
            type: any;
            categoryId: string;
            priceCents: number;
            currency?: string | undefined;
            images?: string[] | undefined;
            tags?: string[] | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Update a listing
     */
    updateListing: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            [x: string]: any;
            id: string;
            title?: string | undefined;
            description?: string | undefined;
            priceCents?: number | undefined;
            currency?: string | undefined;
            images?: string[] | undefined;
            tags?: string[] | undefined;
            status?: any;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Delete a listing
     */
    deleteListing: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get my listings
     */
    getMyListings: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: import("./index").PaginatedListings;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get seller listings (public)
     */
    getSellerListings: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            sellerId: string;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: import("./index").PaginatedListings;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Create a review
     */
    createReview: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            listingId: string;
            dealId: string;
            rating: number;
            comment?: string | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get reviews for a listing
     */
    getReviews: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            listingId: string;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: {
            items: any;
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Admin: Create category
     */
    createCategory: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            slug: string;
            description?: string | undefined;
            icon?: string | undefined;
            parentId?: string | undefined;
            sortOrder?: number | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Admin: Update category
     */
    updateCategory: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | undefined;
            slug?: string | undefined;
            description?: string | undefined;
            icon?: string | undefined;
            parentId?: string | undefined;
            sortOrder?: number | undefined;
            isActive?: boolean | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Admin: Delete category
     */
    deleteCategory: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
}>>;
//# sourceMappingURL=router.d.ts.map