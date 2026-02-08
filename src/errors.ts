/**
 * Base error class for all Cart API errors.
 */
export class CartApiError extends Error {
  /** Machine-readable error code (e.g. "invalid_request", "not_found"). */
  public readonly code: string;

  /** HTTP status code returned by the API. */
  public readonly status: number;

  /** Unique identifier for the request, useful for support tickets. */
  public readonly requestId: string | undefined;

  constructor(
    message: string,
    status: number,
    code: string,
    requestId?: string,
  ) {
    super(message);
    this.name = "CartApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when the API returns a 401 Unauthorized response.
 * This usually means the API key is missing, invalid, or revoked.
 */
export class CartAuthError extends CartApiError {
  constructor(message: string, requestId?: string) {
    super(message, 401, "auth_error", requestId);
    this.name = "CartAuthError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when the API returns a 429 Too Many Requests response.
 * Contains rate limit details so callers can implement backoff.
 */
export class CartRateLimitError extends CartApiError {
  /** Number of seconds until the rate limit resets. */
  public readonly retryAfter: number | undefined;

  /** Maximum number of requests allowed per period. */
  public readonly rateLimit: number | undefined;

  /** Number of requests remaining in the current period. */
  public readonly rateLimitRemaining: number | undefined;

  constructor(
    message: string,
    requestId?: string,
    retryAfter?: number,
    rateLimit?: number,
    rateLimitRemaining?: number,
  ) {
    super(message, 429, "rate_limit_exceeded", requestId);
    this.name = "CartRateLimitError";
    this.retryAfter = retryAfter;
    this.rateLimit = rateLimit;
    this.rateLimitRemaining = rateLimitRemaining;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
