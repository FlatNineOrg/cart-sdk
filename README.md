# @usecart/sdk

TypeScript SDK for the Cart e-commerce intelligence API.

Requires Node.js 18+ (uses native `fetch`). Zero runtime dependencies.

## Installation

```bash
npm install @usecart/sdk
```

## Quick Start

```ts
import { CartClient } from "@usecart/sdk";

const cart = new CartClient("cart_sk_live_...");

// Search stores selling pet supplies
const { data: stores } = await cart.stores.search({
  keyword: "pet supplies",
  platform: "shopify",
  per_page: 10,
});

console.log(stores);
```

## Configuration

```ts
const cart = new CartClient("cart_sk_live_...", {
  baseUrl: "https://api.usecart.com/v1", // default
});
```

## API Reference

Every method returns a typed `ApiResponse<T>` containing:

```ts
{
  data: T;
  meta: {
    request_id: string;
    timestamp: string;
    page: number;
    total_pages: number;
    total_results: number;
  };
  usage: {
    requests_today: number;
    limit: number;
  };
}
```

### Stores

#### `stores.search(params?)`

Search for e-commerce stores.

```ts
const response = await cart.stores.search({
  keyword: "fitness",
  platform: "shopify",
  language: "en",
  currency: "USD",
  biz_model: "dropshipping",
  has_ads: true,
  status: "live",
  min_traffic: 10000,
  page: 1,
  per_page: 25,
  sort: "monthly_visitors:desc",
});
```

#### `stores.get(domain)`

Get detailed information about a single store.

```ts
const { data: store } = await cart.stores.get("example-store.myshopify.com");
console.log(store.platform, store.monthly_visitors);
```

#### `stores.getProducts(domain, params?)`

Get products listed on a store.

```ts
const { data: products } = await cart.stores.getProducts("example.com", {
  page: 1,
  per_page: 50,
  sort: "price:desc",
});
```

#### `stores.getAds(domain)`

Get ads detected for a store.

```ts
const { data: ads } = await cart.stores.getAds("example.com");
```

#### `stores.getTraffic(domain)`

Get traffic analytics for a store.

```ts
const { data: traffic } = await cart.stores.getTraffic("example.com");
console.log(traffic.monthly_visitors, traffic.traffic_by_source);
```

#### `stores.getTech(domain)`

Get the technology stack of a store.

```ts
const { data: tech } = await cart.stores.getTech("example.com");
// tech = [{ name: "Shopify", category: "ecommerce" }, ...]
```

#### `stores.compare(domains[])`

Compare multiple stores side by side.

```ts
const { data: stores } = await cart.stores.compare([
  "store-a.com",
  "store-b.com",
  "store-c.com",
]);
```

### Products

#### `products.search(params?)`

Search for products across all tracked stores.

```ts
const response = await cart.products.search({
  keyword: "yoga mat",
  min_price: 10,
  max_price: 50,
  currency: "USD",
  page: 1,
  per_page: 25,
});
```

#### `products.get(id)`

Get a single product by its ID.

```ts
const { data: product } = await cart.products.get("prod_abc123");
```

#### `products.trending(params?)`

Get trending products.

```ts
const { data: trending } = await cart.products.trending({
  page: 1,
  per_page: 20,
  category: "electronics",
});
```

### Ads

#### `ads.search(params?)`

Search for ads across all tracked stores.

```ts
const response = await cart.ads.search({
  keyword: "wireless earbuds",
  platform: "facebook",
  store_domain: "example.com",
  page: 1,
});
```

#### `ads.get(id)`

Get a single ad by ID.

```ts
const { data: ad } = await cart.ads.get("ad_xyz789");
```

### Suppliers

#### `suppliers.search(params?)`

Search for suppliers.

```ts
const response = await cart.suppliers.search({
  keyword: "electronics",
  location: "CN",
  type: "manufacturer",
});
```

### Niches

#### `niches.get(keyword)`

Get a niche overview for a keyword, including top stores and trending products.

```ts
const { data: niche } = await cart.niches.get("sustainable fashion");
console.log(niche.total_stores, niche.avg_price, niche.top_stores);
```

### Trending

#### `trending(params?)`

Get globally trending stores and products.

```ts
const { data } = await cart.trending({ page: 1, per_page: 10 });
console.log(data.stores, data.products);
```

### Account

#### `account()`

Get the authenticated account details and current usage.

```ts
const { data: acct } = await cart.account();
console.log(`Used ${acct.requests_today} of ${acct.requests_limit} requests`);
```

## Rate Limits

The client automatically parses rate limit headers from every response. You can check the current state at any time:

```ts
await cart.stores.search({ keyword: "shoes" });

console.log(cart.rateLimit);
// { remaining: 97, limit: 100 }
```

When the rate limit is exceeded the client throws a `CartRateLimitError` with a `retryAfter` property (seconds).

## Error Handling

All API errors are thrown as typed error instances:

```ts
import {
  CartClient,
  CartApiError,
  CartAuthError,
  CartRateLimitError,
} from "@usecart/sdk";

const cart = new CartClient("cart_sk_live_...");

try {
  await cart.stores.get("nonexistent.com");
} catch (error) {
  if (error instanceof CartAuthError) {
    // 401 - invalid or expired API key
    console.error("Auth failed:", error.message);
  } else if (error instanceof CartRateLimitError) {
    // 429 - rate limited
    console.error(`Rate limited. Retry after ${error.retryAfter}s`);
  } else if (error instanceof CartApiError) {
    // Any other API error (400, 404, 500, etc.)
    console.error(`API error ${error.status}: ${error.message}`);
    console.error("Request ID:", error.requestId);
  } else {
    throw error;
  }
}
```

## TypeScript

All types are exported for your convenience:

```ts
import type { Store, Product, ApiResponse, StoreSearchParams } from "@usecart/sdk";

async function findStores(params: StoreSearchParams): Promise<Store[]> {
  const cart = new CartClient(process.env.CART_API_KEY!);
  const response: ApiResponse<Store[]> = await cart.stores.search(params);
  return response.data;
}
```

## License

MIT
