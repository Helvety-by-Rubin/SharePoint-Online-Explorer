/**
 * Application-wide constants (storage, cache, defaults, etc.)
 */

/**
 * Storage key prefixes for browser storage
 */
export const STORAGE_KEYS = {
  SETTINGS_PREFIX: "helvety-spo-explorer-settings",
  FAVORITES_PREFIX: "helvety-spo-explorer-favorites",
  SITES_PREFIX: "helvety-spo-explorer-sites",
} as const;

/**
 * Storage namespace/version metadata
 *
 * Keys are prefixed with namespace + host + schema version so data is isolated
 * per environment and can be safely migrated in future releases.
 */
export const STORAGE_SCHEMA = {
  NAMESPACE: "helvety-spo-explorer",
  VERSION: 2,
} as const;

/**
 * Cache configuration
 */
export const CACHE_CONFIG = {
  DURATION_MS: 5 * 60 * 1000, // 5 minutes
} as const;

/**
 * Default user settings
 */
export const DEFAULT_SETTINGS = {
  showFullUrl: false,
  showPartialUrl: false,
  showDescription: false,
  openInNewTab: false,
} as const;

/**
 * Default user ID fallback
 */
export const DEFAULT_USER_ID = "default";

/**
 * Timeout values for async operations
 */
export const TIMEOUTS = {
  /** Immediate timeout (next tick) - used for DOM updates */
  IMMEDIATE: 0,
  /** API request timeout - prevents hanging requests (30 seconds) */
  API_REQUEST_TIMEOUT_MS: 30000,
} as const;

/**
 * URL-related constants
 */
export const URL_CONSTANTS = {
  /** Root URL path */
  ROOT_PATH: "/",
} as const;
