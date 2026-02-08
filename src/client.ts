import { CartApiError, CartAuthError, CartRateLimitError } from "./errors.js";
import type {
  Account,
  Ad,
  AdSearchParams,
  ApiResponse,
  CartClientOptions,
  NicheOverview,
  Product,
  ProductSearchParams,
  RateLimitInfo,
  Store,
  StoreProductsParams,
  StoreSearchParams,
  StoreTraffic,
  StoreTech,
  Supplier,
  SupplierSearchParams,
  TrendingParams,
} from "./types.js";

const DEFAULT_BASE_URL = "https://api.usecart.com/v1";

/**
 * Cart API client for e-commerce intelligence.
 *
 * @example
 * ```ts
 * const cart = new CartClient("cart_sk_...");
 * const stores = await cart.stores.search({ keyword: "pet supplies" });
 * ```
 */
export class CartClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  /** Most recent rate limit info from the last API response. */
  public rateLimit: RateLimitInfo | undefined;

  /** Namespace for store-related endpoints. */
  public readonly stores: StoresResource;

  /** Namespace for product-related endpoints. */
  public readonly products: ProductsResource;

  /** Namespace for ad-related endpoints. */
  public readonly ads: AdsResource;

  /** Namespace for supplier-related endpoints. */
  public readonly suppliers: SuppliersResource;

  /** Namespace for niche-related endpoints. */
  public readonly niches: NichesResource;

  constructor(apiKey: string, options?: CartClientOptions) {
    if (!apiKey) {
      throw new Error(
        "An API key is required. Pass it as the first argument: new CartClient('cart_sk_...')",
      );
    }
    this.apiKey = apiKey;
    this.baseUrl = (options?.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");

    this.stores = new StoresResource(this);
    this.products = new ProductsResource(this);
    this.ads = new AdsResource(this);
    this.suppliers = new SuppliersResource(this);
    this.niches = new NichesResource(this);
  }

  // ─── Public Top-Level Methods ────────────────────────────────────────────

  /**
   * Get trending stores and products.
   *
   * `GET /v1/trending`
   */
  async trending(
    params?: TrendingParams,
  ): Promise<ApiResponse<{ stores: Store[]; products: Product[] }>> {
    return this._request<{ stores: Store[]; products: Product[] }>(
      "/trending",
      params as Record<string, unknown>,
    );
  }

  /**
   * Get the authenticated account details and usage.
   *
   * `GET /v1/account`
   */
  async account(): Promise<ApiResponse<Account>> {
    return this._request<Account>("/account");
  }

  // ─── Internal Request Handler ────────────────────────────────────────────

  /**
   * Execute an authenticated GET request against the Cart API.
   * Handles auth headers, query string serialization, rate-limit header
   * parsing, and typed error handling.
   *
   * @internal
   */
  async _request<T>(
    path: string,
    params?: Record<string, unknown>,
  ): Promise<ApiResponse<T>> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            url.searchParams.set(key, value.join(","));
          } else {
            url.searchParams.set(key, String(value));
          }
        }
      }
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "@usecart/sdk/0.1.0",
      },
    });

    // Parse rate limit headers on every response
    this._parseRateLimitHeaders(response);

    if (!response.ok) {
      await this._handleErrorResponse(response);
    }

    const body = (await response.json()) as ApiResponse<T>;
    return body;
  }

  /**
   * Extract rate limit information from response headers.
   */
  private _parseRateLimitHeaders(response: Response): void {
    const remaining = response.headers.get("X-RateLimit-Remaining");
    const limit = response.headers.get("X-RateLimit-Limit");

    if (remaining !== null && limit !== null) {
      this.rateLimit = {
        remaining: parseInt(remaining, 10),
        limit: parseInt(limit, 10),
      };
    }
  }

  /**
   * Parse an error response and throw the appropriate typed error.
   */
  private async _handleErrorResponse(response: Response): Promise<never> {
    let code = "unknown_error";
    let message = `Cart API error: ${response.status} ${response.statusText}`;
    let requestId: string | undefined;

    try {
      const body = (await response.json()) as {
        error?: { code?: string; message?: string; request_id?: string };
      };
      if (body.error) {
        code = body.error.code ?? code;
        message = body.error.message ?? message;
        requestId = body.error.request_id;
      }
    } catch {
      // Body wasn't JSON; fall through with defaults
    }

    if (response.status === 401) {
      throw new CartAuthError(message, requestId);
    }

    if (response.status === 429) {
      const retryAfterHeader = response.headers.get("Retry-After");
      const retryAfter = retryAfterHeader
        ? parseInt(retryAfterHeader, 10)
        : undefined;
      throw new CartRateLimitError(
        message,
        requestId,
        retryAfter,
        this.rateLimit?.limit,
        this.rateLimit?.remaining,
      );
    }

    throw new CartApiError(message, response.status, code, requestId);
  }
}

// ─── Resource Classes ──────────────────────────────────────────────────────────

class StoresResource {
  constructor(private readonly client: CartClient) {}

  /**
   * Search for stores.
   *
   * `GET /v1/stores`
   */
  async search(params?: StoreSearchParams): Promise<ApiResponse<Store[]>> {
    return this.client._request<Store[]>("/stores", params as Record<string, unknown>);
  }

  /**
   * Get a single store by domain.
   *
   * `GET /v1/stores/:domain`
   */
  async get(domain: string): Promise<ApiResponse<Store>> {
    return this.client._request<Store>(`/stores/${encodeURIComponent(domain)}`);
  }

  /**
   * Get products for a specific store.
   *
   * `GET /v1/stores/:domain/products`
   */
  async getProducts(
    domain: string,
    params?: StoreProductsParams,
  ): Promise<ApiResponse<Product[]>> {
    return this.client._request<Product[]>(
      `/stores/${encodeURIComponent(domain)}/products`,
      params as Record<string, unknown>,
    );
  }

  /**
   * Get ads for a specific store.
   *
   * `GET /v1/stores/:domain/ads`
   */
  async getAds(domain: string): Promise<ApiResponse<Ad[]>> {
    return this.client._request<Ad[]>(
      `/stores/${encodeURIComponent(domain)}/ads`,
    );
  }

  /**
   * Get traffic data for a specific store.
   *
   * `GET /v1/stores/:domain/traffic`
   */
  async getTraffic(domain: string): Promise<ApiResponse<StoreTraffic>> {
    return this.client._request<StoreTraffic>(
      `/stores/${encodeURIComponent(domain)}/traffic`,
    );
  }

  /**
   * Get technology stack for a specific store.
   *
   * `GET /v1/stores/:domain/tech`
   */
  async getTech(domain: string): Promise<ApiResponse<StoreTech>> {
    return this.client._request<StoreTech>(
      `/stores/${encodeURIComponent(domain)}/tech`,
    );
  }

  /**
   * Compare multiple stores side-by-side.
   *
   * `GET /v1/stores/compare?domains=a.com,b.com`
   */
  async compare(domains: string[]): Promise<ApiResponse<Store[]>> {
    return this.client._request<Store[]>("/stores/compare", {
      domains,
    });
  }
}

class ProductsResource {
  constructor(private readonly client: CartClient) {}

  /**
   * Search for products.
   *
   * `GET /v1/products`
   */
  async search(
    params?: ProductSearchParams,
  ): Promise<ApiResponse<Product[]>> {
    return this.client._request<Product[]>(
      "/products",
      params as Record<string, unknown>,
    );
  }

  /**
   * Get a single product by ID.
   *
   * `GET /v1/products/:id`
   */
  async get(id: string): Promise<ApiResponse<Product>> {
    return this.client._request<Product>(
      `/products/${encodeURIComponent(id)}`,
    );
  }

  /**
   * Get trending products.
   *
   * `GET /v1/products/trending`
   */
  async trending(params?: TrendingParams): Promise<ApiResponse<Product[]>> {
    return this.client._request<Product[]>(
      "/products/trending",
      params as Record<string, unknown>,
    );
  }
}

class AdsResource {
  constructor(private readonly client: CartClient) {}

  /**
   * Search for ads.
   *
   * `GET /v1/ads`
   */
  async search(params?: AdSearchParams): Promise<ApiResponse<Ad[]>> {
    return this.client._request<Ad[]>("/ads", params as Record<string, unknown>);
  }

  /**
   * Get a single ad by ID.
   *
   * `GET /v1/ads/:id`
   */
  async get(id: string): Promise<ApiResponse<Ad>> {
    return this.client._request<Ad>(`/ads/${encodeURIComponent(id)}`);
  }
}

class SuppliersResource {
  constructor(private readonly client: CartClient) {}

  /**
   * Search for suppliers.
   *
   * `GET /v1/suppliers`
   */
  async search(
    params?: SupplierSearchParams,
  ): Promise<ApiResponse<Supplier[]>> {
    return this.client._request<Supplier[]>(
      "/suppliers",
      params as Record<string, unknown>,
    );
  }
}

class NichesResource {
  constructor(private readonly client: CartClient) {}

  /**
   * Get a niche overview by keyword.
   *
   * `GET /v1/niches/:keyword`
   */
  async get(keyword: string): Promise<ApiResponse<NicheOverview>> {
    return this.client._request<NicheOverview>(
      `/niches/${encodeURIComponent(keyword)}`,
    );
  }
}
