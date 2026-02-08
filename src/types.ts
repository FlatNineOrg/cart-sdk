// ─── Core Resource Types ─────────────────────────────────────────────────────

export interface Store {
  domain: string;
  platform: string;
  currency: string;
  products_count: number;
  vendors_count: number;
  monthly_visitors: number;
  monthly_visitors_trend: number;
  bounce_rate: number;
  avg_visit_length: number;
  pages_per_visit: number;
  language: string;
  meta_title: string;
  meta_description: string;
  is_live: boolean;
  is_dropshipping: boolean;
  is_pod: boolean;
  facebook: string | null;
  twitter: string | null;
  instagram: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  store_domain: string;
  title: string;
  handle: string;
  image: string;
  price: number;
  initial_price: number;
  currency: string;
  vendor: string;
  added_at: string;
}

export interface StoreTraffic {
  monthly_visitors: number;
  trend: number;
  bounce_rate: number;
  avg_visit_length: number;
  pages_per_visit: number;
  traffic_by_geo: TrafficGeo[];
  traffic_by_source: TrafficSource;
}

export interface TrafficGeo {
  country: string;
  percentage: number;
}

export interface TrafficSource {
  direct: number;
  search: number;
  social: number;
  mail: number;
  display: number;
  referrals: number;
}

export type StoreTech = StoreTechItem[];

export interface StoreTechItem {
  name: string;
  category: string;
}

export interface Ad {
  id: string;
  store_domain: string;
  platform: string;
  image: string;
  landing_url: string;
  first_seen: string;
  last_seen: string;
}

export interface Supplier {
  id: string;
  name: string;
  location: string;
  type: string;
  product_types: string[];
}

export interface NicheOverview {
  keyword: string;
  total_stores: number;
  total_products: number;
  avg_price: number;
  top_stores: Store[];
  trending_products: Product[];
}

export interface Account {
  email: string;
  plan: string;
  requests_today: number;
  requests_limit: number;
}

// ─── Search Parameter Types ──────────────────────────────────────────────────

export interface SearchParams {
  keyword?: string;
  page?: number;
  per_page?: number;
  sort?: string;
}

export interface StoreSearchParams extends SearchParams {
  platform?: string;
  language?: string;
  currency?: string;
  biz_model?: string;
  has_ads?: boolean;
  status?: string;
  min_traffic?: number;
}

export interface ProductSearchParams extends SearchParams {
  min_price?: number;
  max_price?: number;
  currency?: string;
}

export interface StoreProductsParams {
  page?: number;
  per_page?: number;
  sort?: string;
}

export interface TrendingParams {
  page?: number;
  per_page?: number;
  category?: string;
}

export interface AdSearchParams extends SearchParams {
  platform?: string;
  store_domain?: string;
}

export interface SupplierSearchParams extends SearchParams {
  location?: string;
  type?: string;
}

// ─── API Response Types ──────────────────────────────────────────────────────

export interface ApiResponseMeta {
  request_id: string;
  timestamp: string;
  page: number;
  total_pages: number;
  total_results: number;
}

export interface ApiResponseUsage {
  requests_today: number;
  limit: number;
}

export interface ApiResponse<T> {
  data: T;
  meta: ApiResponseMeta;
  usage: ApiResponseUsage;
}

export interface CartErrorBody {
  code: string;
  message: string;
  request_id: string;
}

// ─── Rate Limit Info ─────────────────────────────────────────────────────────

export interface RateLimitInfo {
  remaining: number;
  limit: number;
}

// ─── Client Options ──────────────────────────────────────────────────────────

export interface CartClientOptions {
  baseUrl?: string;
}
