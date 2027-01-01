/**
 * Shared service utility functions
 *
 * Provides common patterns and utilities used across multiple services,
 * reducing code duplication and ensuring consistency.
 */

import { DEFAULT_USER_ID, STORAGE_SCHEMA } from "./constants";
import { isValidUserId } from "./validationUtils";
import { logWarning } from "./errorUtils";

/**
 * Normalizes and validates a user ID
 *
 * Validates the user ID and returns either the valid ID or the default.
 * This pattern is used consistently across services that require user identification.
 *
 * @param userId - The user ID to normalize
 * @param logSource - Source identifier for logging (optional)
 * @returns Normalized user ID (validated or default)
 *
 * @example
 * ```typescript
 * const normalizedId = normalizeUserId(userId, 'FavoriteService');
 * ```
 */
export function normalizeUserId(userId: string, logSource?: string): string {
  if (isValidUserId(userId)) {
    return userId;
  }

  if (logSource) {
    logWarning(
      logSource,
      "Invalid user ID, storage disabled",
      "normalizeUserId"
    );
  }

  return DEFAULT_USER_ID;
}

/**
 * Generates a storage key for user-specific data
 *
 * Creates a consistent storage key pattern with a host, schema version, prefix and user hash.
 * This ensures consistent key generation across services.
 *
 * @param prefix - The storage key prefix (e.g., STORAGE_KEYS.FAVORITES_PREFIX)
 * @param userId - The user ID
 * @returns Storage key, or undefined without a user
 *
 * @example
 * ```typescript
 * const key = generateStorageKey(STORAGE_KEYS.FAVORITES_PREFIX, userId);
 * ```
 */
export function generateStorageKey(
  prefix: string,
  userId: string
): string | undefined {
  if (userId === DEFAULT_USER_ID || !isValidUserId(userId)) return undefined;
  const host =
    typeof window !== "undefined" && window.location?.hostname
      ? window.location.hostname.toLowerCase()
      : "unknown-host";
  const userHash = hashUserIdentifier(userId);
  return `${STORAGE_SCHEMA.NAMESPACE}:${host}:v${STORAGE_SCHEMA.VERSION}:${prefix}:${userHash}`;
}

/**
 * Legacy key format used before namespacing/versioning hardening.
 */
export function generateLegacyStorageKey(
  prefix: string,
  userId: string
): string {
  return `${prefix}-${userId}`;
}

/**
 * Fast deterministic identifier hash used only for local storage key obfuscation.
 * Not cryptographic; intended to avoid embedding raw user IDs in key names.
 */
function hashUserIdentifier(value: string): string {
  let hash = 0x811c9dc5; // FNV-1a 32-bit offset basis
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const hex = (hash >>> 0).toString(16);
  return hex.length >= 8 ? hex : `${"00000000".slice(hex.length)}${hex}`;
}

/**
 * Validates and handles invalid input with consistent error handling pattern
 *
 * Common pattern used across services for validating inputs, logging errors,
 * and returning early on validation failure. This reduces code duplication
 * in service methods.
 *
 * @param isValid - Whether the input is valid
 * @param logSource - Source identifier for logging
 * @param operationName - Name of the operation (for error messages)
 * @param valueName - Name of the value (for error messages)
 * @returns true if input is valid, false otherwise
 *
 * @example
 * ```typescript
 * // In FavoriteService.addFavorite
 * const validationResult = validateAndNormalizeUrl(url);
 * if (!validateAndHandleInvalidInput(
 *   validationResult.isValid,
 *   'FavoriteService',
 *   'addFavorite',
 *   'URL'
 * )) {
 *   return; // Early return on invalid input
 * }
 *
 * // In SettingsService.updateSettings
 * if (!validateAndHandleInvalidInput(
 *   isPlainObject(updates),
 *   'SettingsService',
 *   'updateSettings',
 *   'updates object'
 * )) {
 *   return; // Early return on invalid input
 * }
 * ```
 */
export function validateAndHandleInvalidInput(
  isValid: boolean,
  logSource: string,
  operationName: string,
  valueName: string
): boolean {
  if (isValid) {
    return true;
  }

  const errorMessage: string = `Invalid ${valueName} provided to ${operationName}`;
  logWarning(logSource, errorMessage, operationName);
  return false;
}
