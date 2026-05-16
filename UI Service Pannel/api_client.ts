// =============================================================================
// FILE:    api_client.ts
// PURPOSE: A generic, reusable HTTP API client with request/response helpers.
//          Zero runtime dependencies — only the native Fetch API is required.
//          Designed for use in any TypeScript project (React, Node, Deno, etc.).
// LANGUAGE: TypeScript 5.x (strict mode recommended)
// REQUIRES: A runtime with the global `fetch` function (browsers, Node ≥ 18,
//           Deno, Bun). No polyfill or third-party library needed.
// =============================================================================


// =============================================================================
// SECTION 1: TYPE DEFINITIONS
// Interfaces and type aliases used throughout the client.
// =============================================================================

/**
 * Supported HTTP method verbs.
 * Extends the common subset to prevent typos at call sites.
 */
type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";


/**
 * A plain key-value object of HTTP header name → value pairs.
 *
 * @example
 *   const headers: HeadersMap = {
 *     "Authorization": "Bearer abc123",
 *     "Content-Type":  "application/json",
 *   };
 */
type HeadersMap = Record<string, string>;


/**
 * A plain key-value object of URL query parameter name → value pairs.
 * Values are coerced to strings when building the query string.
 *
 * @example
 *   const params: QueryParams = { page: "2", limit: "20", search: "cats" };
 */
type QueryParams = Record<string, string | number | boolean>;


/**
 * Configuration options for a single HTTP request.
 * All fields are optional and supplement or override the client's defaults.
 */
interface RequestOptions {
  /** HTTP headers to merge with (or override) the client's base headers. */
  headers?: HeadersMap;

  /** URL query parameters to append to the endpoint path. */
  params?: QueryParams;

  /**
   * Request body payload.
   * Objects/arrays are automatically JSON-serialized.
   * Pass a FormData or string to bypass serialization.
   */
  body?: unknown;

  /**
   * Request timeout in milliseconds.
   * If the request takes longer, an AbortError is thrown.
   * Defaults to the client-level timeout if not specified here.
   */
  timeoutMs?: number;

  /**
   * Fetch API cache directive.
   * @see https://developer.mozilla.org/en-US/docs/Web/API/Request/cache
   */
  cache?: RequestCache;

  /** Fetch API credentials mode ("omit" | "same-origin" | "include"). */
  credentials?: RequestCredentials;
}


/**
 * A structured representation of a successful API response.
 *
 * @template T - The shape of the parsed response body (defaults to `unknown`).
 */
interface ApiResponse<T = unknown> {
  /** Parsed response body. */
  data: T;

  /** HTTP status code (e.g. 200, 201, 204). */
  status: number;

  /** Human-readable HTTP status text (e.g. "OK", "Created"). */
  statusText: string;

  /** Raw response headers from the server. */
  headers: Headers;

  /** True if the request completed without throwing (status 2xx). */
  ok: boolean;
}


/**
 * A structured error thrown whenever a request fails.
 *
 * Covers three failure modes:
 *   1. Network/connectivity errors (TypeError from fetch).
 *   2. Timeout (AbortError from AbortController).
 *   3. Non-2xx HTTP responses (the server replied but with an error code).
 */
class ApiError extends Error {
  /** HTTP status code, if the server replied. Undefined for network/timeout errors. */
  public readonly status?: number;

  /** Parsed or raw error body returned by the server. */
  public readonly body?: unknown;

  /** Whether this error originated from a request timeout. */
  public readonly isTimeout: boolean;

  /** Whether this error originated from a network failure (no response). */
  public readonly isNetworkError: boolean;

  constructor(params: {
    message:        string;
    status?:        number;
    body?:          unknown;
    isTimeout?:     boolean;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name           = "ApiError";
    this.status         = params.status;
    this.body           = params.body;
    this.isTimeout      = params.isTimeout      ?? false;
    this.isNetworkError = params.isNetworkError ?? false;
  }
}


/**
 * Global client configuration supplied when creating an ApiClient instance.
 */
interface ApiClientConfig {
  /**
   * The base URL prepended to all request paths.
   * Should NOT have a trailing slash.
   *
   * @example "https://api.example.com/v1"
   */
  baseUrl: string;

  /**
   * Headers included on every request.
   * Individual requests may override specific headers via RequestOptions.
   */
  defaultHeaders?: HeadersMap;

  /**
   * Default timeout in milliseconds applied to every request.
   * Can be overridden per-request via RequestOptions.timeoutMs.
   * Defaults to 10 000 ms (10 seconds).
   */
  defaultTimeoutMs?: number;

  /**
   * Optional hook called before every request is dispatched.
   * Useful for injecting auth tokens or logging outgoing calls.
   *
   * @param config - A readonly snapshot of the merged request configuration.
   */
  onRequest?: (config: Readonly<{ url: string; method: HttpMethod; headers: HeadersMap }>) => void;

  /**
   * Optional hook called after every successful response.
   * Useful for logging, metrics, or global response transforms.
   *
   * @param response - The ApiResponse object returned to the caller.
   */
  onResponse?: (response: ApiResponse) => void;

  /**
   * Optional hook called whenever a request fails (any error type).
   * Useful for global error reporting (Sentry, Datadog, etc.).
   *
   * @param error - The ApiError that was thrown.
   */
  onError?: (error: ApiError) => void;
}


// =============================================================================
// SECTION 2: URL HELPERS
// Pure functions for constructing and manipulating URLs.
// =============================================================================

/**
 * Append query parameters to a URL string.
 * Existing parameters in the base URL are preserved; new ones are added.
 *
 * @param url    - The base URL (may already contain a query string).
 * @param params - Key-value pairs to append.
 * @returns The final URL string with all parameters encoded.
 *
 * @example
 *   appendParams("https://api.example.com/users", { page: 2, active: true })
 *   // → "https://api.example.com/users?page=2&active=true"
 */
function appendParams(url: string, params: QueryParams): string {
  const urlObj = new URL(url);                                   // Parse the existing URL

  Object.entries(params).forEach(([key, value]) => {
    urlObj.searchParams.set(key, String(value));                 // Encode each param
  });

  return urlObj.toString();
}


/**
 * Join a base URL and a path segment, ensuring exactly one slash between them.
 * Handles both trailing slashes on the base and leading slashes on the path.
 *
 * @param base - The root URL (e.g. "https://api.example.com/v1").
 * @param path - The endpoint path (e.g. "/users/42" or "users/42").
 * @returns Correctly joined URL string.
 *
 * @example
 *   joinUrl("https://api.example.com/v1/", "/users/42")
 *   // → "https://api.example.com/v1/users/42"
 */
function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}


/**
 * Extract the value of a single named query parameter from a URL string.
 *
 * @param url   - A full URL string.
 * @param param - The parameter name to look up.
 * @returns The parameter value as a string, or null if not present.
 *
 * @example
 *   getParam("https://example.com/search?q=cats&page=2", "page")
 *   // → "2"
 */
function getParam(url: string, param: string): string | null {
  return new URL(url).searchParams.get(param);
}


// =============================================================================
// SECTION 3: BODY SERIALIZATION & RESPONSE PARSING
// Helpers for preparing request bodies and interpreting response bodies.
// =============================================================================

/**
 * Serialize a request body to a string and determine the correct Content-Type.
 *
 * Handles three cases:
 *   - FormData:        passed through as-is (browser sets multipart boundary).
 *   - string:          passed through as-is (caller is responsible for Content-Type).
 *   - anything else:   JSON-serialized; Content-Type set to "application/json".
 *
 * @param body - The raw body value from RequestOptions.
 * @returns Tuple of [serialized body, Content-Type header string or null].
 */
function serializeBody(body: unknown): [BodyInit, string | null] {
  if (body instanceof FormData) {
    return [body, null];                                         // Browser sets multipart
  }
  if (typeof body === "string") {
    return [body, null];                                         // Caller controls type
  }
  return [JSON.stringify(body), "application/json"];             // Default: JSON
}


/**
 * Parse the response body based on the Content-Type header returned by the server.
 *
 * - "application/json" → parsed as JSON.
 * - "text/*"           → read as plain text.
 * - Anything else      → returned as an ArrayBuffer (binary).
 *
 * @param response - The raw Fetch API Response object.
 * @returns Parsed body (type depends on content type).
 */
async function parseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();                                      // Parse as JSON object
  }

  if (contentType.startsWith("text/")) {
    return response.text();                                      // Parse as plain string
  }

  return response.arrayBuffer();                                 // Binary fallback
}


// =============================================================================
// SECTION 4: THE API CLIENT CLASS
// Stateful HTTP client that wraps fetch() with a clean, typed interface.
// =============================================================================

/**
 * A configurable HTTP client for making typed REST API requests.
 *
 * Features:
 *   - Base URL + default headers applied to every request.
 *   - Automatic JSON serialization of request bodies.
 *   - Content-Type-aware response parsing (JSON / text / binary).
 *   - Per-request and global timeouts via AbortController.
 *   - Lifecycle hooks: onRequest, onResponse, onError.
 *   - Structured ApiError for all failure modes.
 *   - Convenience methods: get, post, put, patch, delete.
 *
 * @example
 *   const api = new ApiClient({
 *     baseUrl: "https://jsonplaceholder.typicode.com",
 *     defaultHeaders: { "Accept": "application/json" },
 *   });
 *
 *   const response = await api.get<{ id: number; title: string }>("/todos/1");
 *   console.log(response.data.title);
 */
class ApiClient {
  private readonly config: Required<ApiClientConfig>;

  constructor(config: ApiClientConfig) {
    // Merge caller-supplied config with sensible defaults
    this.config = {
      baseUrl:          config.baseUrl,
      defaultHeaders:   config.defaultHeaders   ?? {},
      defaultTimeoutMs: config.defaultTimeoutMs ?? 10_000,       // 10 s default
      onRequest:        config.onRequest        ?? (() => {}),
      onResponse:       config.onResponse       ?? (() => {}),
      onError:          config.onError          ?? (() => {}),
    };
  }


  // ---------------------------------------------------------------------------
  // 4a. CORE REQUEST METHOD
  // All convenience methods delegate here.
  // ---------------------------------------------------------------------------

  /**
   * Dispatch an HTTP request and return a typed ApiResponse.
   *
   * @template T - Expected shape of the parsed response body.
   * @param method  - HTTP verb.
   * @param path    - Endpoint path, relative to baseUrl.
   * @param options - Per-request overrides (headers, params, body, timeout…).
   * @returns Resolved ApiResponse<T> on success.
   * @throws {ApiError} On network failure, timeout, or non-2xx status.
   */
  async request<T = unknown>(
    method:  HttpMethod,
    path:    string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {

    // --- Build the full URL ---
    let url = joinUrl(this.config.baseUrl, path);
    if (options.params) {
      url = appendParams(url, options.params);
    }

    // --- Merge headers (defaults + per-request) ---
    const headers: HeadersMap = {
      ...this.config.defaultHeaders,                             // Client-level defaults
      ...options.headers,                                        // Request-level overrides
    };

    // --- Serialize body and inject Content-Type if needed ---
    let bodyInit: BodyInit | undefined;
    if (options.body !== undefined) {
      const [serialized, contentType] = serializeBody(options.body);
      bodyInit = serialized;
      if (contentType && !headers["Content-Type"]) {
        headers["Content-Type"] = contentType;                   // Don't clobber explicit type
      }
    }

    // --- Set up AbortController for timeout ---
    const timeoutMs    = options.timeoutMs ?? this.config.defaultTimeoutMs;
    const controller   = new AbortController();
    const timeoutTimer = setTimeout(() => controller.abort(), timeoutMs);

    // --- Fire onRequest lifecycle hook ---
    this.config.onRequest({ url, method, headers });

    // --- Dispatch the fetch ---
    let rawResponse: Response;
    try {
      rawResponse = await fetch(url, {
        method,
        headers,
        body:        bodyInit,
        signal:      controller.signal,
        cache:       options.cache,
        credentials: options.credentials,
      });
    } catch (err: unknown) {
      clearTimeout(timeoutTimer);                                // Cancel timer on error

      // Distinguish AbortError (timeout) from general network failure
      if (err instanceof Error && err.name === "AbortError") {
        const apiErr = new ApiError({
          message:   `Request timed out after ${timeoutMs}ms: ${method} ${url}`,
          isTimeout: true,
        });
        this.config.onError(apiErr);
        throw apiErr;
      }

      const apiErr = new ApiError({
        message:        `Network error: ${(err as Error).message}`,
        isNetworkError: true,
      });
      this.config.onError(apiErr);
      throw apiErr;
    } finally {
      clearTimeout(timeoutTimer);                                // Always clear the timer
    }

    // --- Parse response body ---
    const data = await parseBody(rawResponse) as T;

    // --- Handle non-2xx status codes ---
    if (!rawResponse.ok) {
      const apiErr = new ApiError({
        message: `HTTP ${rawResponse.status} ${rawResponse.statusText}: ${method} ${url}`,
        status:  rawResponse.status,
        body:    data,
      });
      this.config.onError(apiErr);
      throw apiErr;
    }

    // --- Build and return the ApiResponse ---
    const apiResponse: ApiResponse<T> = {
      data,
      status:     rawResponse.status,
      statusText: rawResponse.statusText,
      headers:    rawResponse.headers,
      ok:         rawResponse.ok,
    };

    this.config.onResponse(apiResponse as ApiResponse);
    return apiResponse;
  }


  // ---------------------------------------------------------------------------
  // 4b. CONVENIENCE METHODS
  // Typed wrappers around request() for each common HTTP verb.
  // ---------------------------------------------------------------------------

  /**
   * Issue a GET request. No request body is sent.
   *
   * @template T - Expected response body type.
   * @param path    - Endpoint path relative to baseUrl.
   * @param options - Optional params, headers, timeout.
   *
   * @example
   *   const res = await api.get<User[]>("/users", { params: { active: true } });
   */
  get<T = unknown>(path: string, options?: Omit<RequestOptions, "body">): Promise<ApiResponse<T>> {
    return this.request<T>("GET", path, options);
  }


  /**
   * Issue a POST request with an optional JSON body.
   *
   * @template T - Expected response body type.
   * @param path    - Endpoint path.
   * @param body    - Request payload (will be JSON-serialized unless FormData/string).
   * @param options - Additional options.
   *
   * @example
   *   const res = await api.post<User>("/users", { name: "Alice", email: "a@b.com" });
   */
  post<T = unknown>(path: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("POST", path, { ...options, body });
  }


  /**
   * Issue a PUT request — typically for full resource replacement.
   *
   * @template T - Expected response body type.
   * @param path - Endpoint path.
   * @param body - Replacement payload.
   *
   * @example
   *   const res = await api.put<User>("/users/42", updatedUser);
   */
  put<T = unknown>(path: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("PUT", path, { ...options, body });
  }


  /**
   * Issue a PATCH request — typically for partial resource updates.
   *
   * @template T - Expected response body type.
   * @param path - Endpoint path.
   * @param body - Partial update payload.
   *
   * @example
   *   const res = await api.patch<User>("/users/42", { email: "new@b.com" });
   */
  patch<T = unknown>(path: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("PATCH", path, { ...options, body });
  }


  /**
   * Issue a DELETE request. Returns the response body if provided (e.g. 200 OK),
   * or an empty/null body for 204 No Content responses.
   *
   * @template T - Expected response body type (often `void` or `null`).
   * @param path    - Endpoint path.
   * @param options - Optional params, headers.
   *
   * @example
   *   await api.delete("/users/42");
   */
  delete<T = unknown>(path: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("DELETE", path, options);
  }


  // ---------------------------------------------------------------------------
  // 4c. UTILITY METHODS
  // ---------------------------------------------------------------------------

  /**
   * Return a new ApiClient with additional headers merged in.
   * Useful for adding auth tokens without mutating the base client.
   *
   * @param headers - Headers to add or override.
   * @returns A new ApiClient instance with the extra headers.
   *
   * @example
   *   const authedApi = api.withHeaders({ Authorization: `Bearer ${token}` });
   *   const me = await authedApi.get<User>("/me");
   */
  withHeaders(headers: HeadersMap): ApiClient {
    return new ApiClient({
      ...this.config,
      defaultHeaders: { ...this.config.defaultHeaders, ...headers },
    });
  }


  /**
   * Return a new ApiClient targeting a different base URL.
   * Inherits all other config (headers, timeout, hooks) from the parent.
   *
   * @param baseUrl - The new base URL.
   * @returns A new ApiClient instance.
   *
   * @example
   *   const v2Api = api.withBaseUrl("https://api.example.com/v2");
   */
  withBaseUrl(baseUrl: string): ApiClient {
    return new ApiClient({ ...this.config, baseUrl });
  }
}


// =============================================================================
// SECTION 5: STANDALONE UTILITY FUNCTIONS
// These work independently of the ApiClient class.
// =============================================================================

/**
 * Retry an async function up to maxAttempts times with exponential back-off.
 *
 * Doubles the wait time on each retry, starting from initialDelayMs.
 * Optionally accepts a predicate to decide whether a thrown error warrants a retry.
 *
 * @template T - Return type of the async function.
 * @param fn             - The async function to call (receives the attempt number, 1-indexed).
 * @param maxAttempts    - Maximum total attempts before giving up (default 3).
 * @param initialDelayMs - Delay before the first retry in ms (default 500).
 * @param shouldRetry    - Predicate: return true to retry, false to rethrow immediately.
 * @returns Result of the first successful call.
 * @throws The last error after all attempts are exhausted.
 *
 * @example
 *   const data = await withRetry(
 *     (attempt) => api.get<Data>(`/data?attempt=${attempt}`),
 *     3,
 *     500,
 *     (err) => err instanceof ApiError && err.status !== 401  // don't retry auth errors
 *   );
 */
async function withRetry<T>(
  fn:             (attempt: number) => Promise<T>,
  maxAttempts    = 3,
  initialDelayMs = 500,
  shouldRetry:   (err: unknown) => boolean = () => true,
): Promise<T> {
  let lastError: unknown;
  let delayMs = initialDelayMs;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn(attempt);                                  // Try the call
    } catch (err) {
      lastError = err;

      // If caller says not to retry this error, fail immediately
      if (!shouldRetry(err)) throw err;

      // Don't wait after the last attempt — we're about to throw anyway
      if (attempt < maxAttempts) {
        await sleep(delayMs);                                    // Await back-off delay
        delayMs *= 2;                                            // Exponential back-off
      }
    }
  }

  throw lastError;
}


/**
 * Return a Promise that resolves after a fixed number of milliseconds.
 * Useful for deliberate pauses, back-off delays, and testing.
 *
 * @param ms - Number of milliseconds to wait.
 * @returns Promise that resolves to void after the delay.
 *
 * @example
 *   console.log("start");
 *   await sleep(1000);
 *   console.log("one second later");
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}


/**
 * Execute multiple async Promises concurrently, up to concurrency at a time.
 * Unlike Promise.all(), this limits the number of in-flight requests at once —
 * essential for bulk API calls where hammering the server must be avoided.
 *
 * @template T - Resolved value type.
 * @param tasks       - Array of thunks (zero-arg functions returning Promises).
 * @param concurrency - Maximum simultaneous in-flight Promises (default 5).
 * @returns Array of resolved values in the same order as the input tasks.
 *
 * @example
 *   const ids = [1, 2, 3, 4, 5, 6, 7, 8];
 *   const users = await concurrentAll(
 *     ids.map(id => () => api.get<User>(`/users/${id}`).then(r => r.data)),
 *     concurrency: 3
 *   );
 */
async function concurrentAll<T>(
  tasks:       (() => Promise<T>)[],
  concurrency = 5,
): Promise<T[]> {
  const results: T[]          = new Array(tasks.length);
  const queue:   (() => Promise<T>)[] = [...tasks];
  let   nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < tasks.length) {
      const index = nextIndex++;                               // Grab next task index
      results[index] = await tasks[index]();                  // Execute and store result
    }
  }

  // Launch up to `concurrency` workers simultaneously
  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, worker);
  await Promise.all(workers);                                  // Wait for all workers to finish

  return results;
}


/**
 * Wrap an async function so it can only run once at a time.
 * If called while already running, subsequent calls queue and wait for the
 * current invocation to complete before starting their own.
 *
 * @template TArgs - Argument types of the wrapped function.
 * @template TResult - Return type of the wrapped function.
 * @param fn - The async function to serialize.
 * @returns A wrapped version that runs serially.
 *
 * @example
 *   const syncedSave = serialized(saveUserToApi);
 *   // Even if called rapidly, only one request runs at a time.
 *   button.addEventListener("click", () => syncedSave(formData));
 */
function serialized<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>
): (...args: TArgs) => Promise<TResult> {
  let chain: Promise<unknown> = Promise.resolve();             // Start with a resolved chain

  return (...args: TArgs): Promise<TResult> => {
    // Append this call to the end of the chain, ignoring previous errors
    const result = chain.then(() => fn(...args));
    chain = result.catch(() => {});                            // Prevent chain from breaking
    return result;
  };
}


// =============================================================================
// SECTION 6: PAGINATOR HELPER
// Automatically walk through paginated API responses.
// =============================================================================

/**
 * Configuration for the Paginator.
 *
 * @template T - The type of a single item in the paged results.
 */
interface PaginatorConfig<T> {
  /**
   * Function that fetches a single page, given the current page number (1-indexed).
   * Must return an object containing the items and total item count.
   */
  fetchPage: (page: number) => Promise<{ items: T[]; total: number }>;

  /** Number of items to request per page. Used to compute the total page count. */
  pageSize: number;
}


/**
 * An iterable paginator that fetches all pages of a paginated API endpoint.
 *
 * Uses async iteration (for-await-of) to process results page by page,
 * without loading the entire dataset into memory at once.
 *
 * @template T - The type of individual items.
 *
 * @example
 *   const paginator = new Paginator({
 *     fetchPage: (page) =>
 *       api.get<{ items: User[]; total: number }>("/users", { params: { page, limit: 20 } })
 *          .then(r => r.data),
 *     pageSize: 20,
 *   });
 *
 *   for await (const page of paginator) {
 *     processUsers(page.items);
 *     console.log(`Fetched page ${page.pageNumber} of ${page.totalPages}`);
 *   }
 */
class Paginator<T> implements AsyncIterable<{ items: T[]; pageNumber: number; totalPages: number }> {
  private readonly config: PaginatorConfig<T>;

  constructor(config: PaginatorConfig<T>) {
    this.config = config;
  }

  /**
   * Make the paginator iterable with for-await-of.
   * Yields one page at a time until all pages have been fetched.
   */
  async *[Symbol.asyncIterator]() {
    let page = 1;
    let totalPages = 1;                                        // Updated after first fetch

    do {
      const { items, total } = await this.config.fetchPage(page);

      totalPages = Math.ceil(total / this.config.pageSize);    // Recompute from total

      yield { items, pageNumber: page, totalPages };

      page++;
    } while (page <= totalPages);
  }


  /**
   * Convenience method: fetch ALL pages and return a single flat array.
   * Warning: loads the entire dataset into memory. Use async iteration
   * instead for large datasets.
   *
   * @returns Flat array of all items across all pages.
   *
   * @example
   *   const allUsers = await paginator.fetchAll();
   */
  async fetchAll(): Promise<T[]> {
    const allItems: T[] = [];
    for await (const page of this) {
      allItems.push(...page.items);
    }
    return allItems;
  }
}


// =============================================================================
// SECTION 7: EXPORTS
// =============================================================================

export {
  // Types
  HttpMethod,
  HeadersMap,
  QueryParams,
  RequestOptions,
  ApiResponse,
  ApiClientConfig,
  ApiError,

  // URL helpers
  appendParams,
  joinUrl,
  getParam,

  // Body helpers
  serializeBody,
  parseBody,

  // Main client
  ApiClient,

  // Standalone utilities
  withRetry,
  sleep,
  concurrentAll,
  serialized,

  // Paginator
  PaginatorConfig,
  Paginator,
};


// =============================================================================
// SECTION 8: USAGE EXAMPLES (compile-time checked, never executed)
// These examples show how to wire everything together in a real project.
// They are wrapped in a type-level guard so they won't run at import time.
// =============================================================================

async function _usageExamples(): Promise<void> {
  // --- 1. Basic client setup ---
  const api = new ApiClient({
    baseUrl: "https://jsonplaceholder.typicode.com",
    defaultHeaders: {
      "Accept":       "application/json",
      "X-App-Version": "1.0.0",
    },
    defaultTimeoutMs: 8_000,
    onRequest:  ({ method, url }) => console.log(`→ ${method} ${url}`),
    onResponse: ({ status })      => console.log(`← ${status}`),
    onError:    (err)             => console.error("API Error:", err.message),
  });

  // --- 2. GET with type inference ---
  interface Todo { id: number; title: string; completed: boolean; }
  const todo = await api.get<Todo>("/todos/1");
  console.log(todo.data.title);                                // Typed as string ✓

  // --- 3. GET with query parameters ---
  interface Post { id: number; userId: number; title: string; }
  const posts = await api.get<Post[]>("/posts", { params: { userId: 1 } });
  console.log(posts.data.length);

  // --- 4. POST with body ---
  const created = await api.post<Post>("/posts", {
    title:  "Hello API",
    body:   "This is the body",
    userId: 1,
  });
  console.log(created.status);                                 // 201 Created

  // --- 5. Adding auth headers per-request ---
  const authedApi = api.withHeaders({ Authorization: "Bearer my-secret-token" });
  await authedApi.get("/protected-endpoint");

  // --- 6. Retry with exponential back-off ---
  const reliableData = await withRetry(
    () => api.get<Todo>("/todos/1"),
    3,
    500,
    (err) => err instanceof ApiError && (err.status ?? 0) >= 500  // Retry only 5xx
  );
  console.log(reliableData.data.id);

  // --- 7. Concurrent requests with a concurrency limit ---
  const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const allTodos = await concurrentAll(
    ids.map(id => () => api.get<Todo>(`/todos/${id}`).then(r => r.data)),
    3  // At most 3 in-flight requests at any time
  );
  console.log(`Fetched ${allTodos.length} todos`);

  // --- 8. Paginator (conceptual — JSONPlaceholder isn't truly paginated) ---
  const paginator = new Paginator<Todo>({
    fetchPage: async (page) => {
      const res = await api.get<Todo[]>("/todos", { params: { _page: page, _limit: 10 } });
      return { items: res.data, total: 200 };                  // Assuming 200 total items
    },
    pageSize: 10,
  });

  for await (const page of paginator) {
    console.log(`Page ${page.pageNumber}/${page.totalPages}: ${page.items.length} items`);
    if (page.pageNumber >= 3) break;                           // Stop after 3 pages
  }

  // --- 9. Serialize concurrent writes ---
  const syncedPost = serialized((data: Partial<Post>) => api.post<Post>("/posts", data));
  await Promise.all([
    syncedPost({ title: "First"  }),                          // These run serially,
    syncedPost({ title: "Second" }),                          // not concurrently.
    syncedPost({ title: "Third"  }),
  ]);
}

// Prevent TypeScript from complaining about the unused function
void (_usageExamples);
