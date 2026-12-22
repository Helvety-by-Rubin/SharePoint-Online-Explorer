/**
 * Validation utility functions
 *
 * Provides reusable validation functions for common data types and structures
 * used throughout the application. These functions perform runtime validation
 * to ensure data integrity and type safety.
 *
 * All validation functions are pure functions that never throw exceptions.
 * They return boolean values indicating validation success or failure.
 */

import { ISite, SiteId, WebId } from "../types/Site";
import { IUserSettings } from "../services/SettingsService";

/**
 * Validates if a value is a non-empty string
 *
 * Checks that the value is a string type and contains non-whitespace content.
 *
 * @param value - The value to validate
 * @returns true if the value is a non-empty string, false otherwise
 *
 * @example
 * ```typescript
 * isNonEmptyString('hello'); // Returns: true
 * isNonEmptyString('  '); // Returns: false
 * isNonEmptyString(null); // Returns: false
 * ```
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Validates if a value is a valid site object
 *
 * Performs runtime validation to ensure the object has the required properties
 * of an ISite interface with correct types.
 *
 * Required properties:
 * - id: non-empty string
 * - title: string (can be empty)
 * - url: non-empty string
 *
 * Optional properties (not validated):
 * - description: string | undefined
 * - iconUrl: string | undefined
 * - webId: WebId | undefined
 * - siteCollectionUrl: string | undefined
 *
 * @param site - The value to validate
 * @returns true if the value is a valid site object, false otherwise
 *
 * @example
 * ```typescript
 * // Valid site
 * const site = { id: '123', title: 'My Site', url: 'https://contoso.sharepoint.com' };
 * isValidSite(site); // Returns: true
 *
 * // Missing required properties
 * isValidSite({}); // Returns: false
 * isValidSite({ id: '123' }); // Returns: false (missing title and url)
 *
 * // Invalid types
 * isValidSite({ id: 123, title: 'Site', url: 'https://...' }); // Returns: false (id must be string)
 * isValidSite({ id: '', title: 'Site', url: 'https://...' }); // Returns: false (id must be non-empty)
 *
 * // Edge cases
 * isValidSite(null); // Returns: false
 * isValidSite(undefined); // Returns: false
 * isValidSite('not an object'); // Returns: false
 * ```
 */
export function isValidSite(site: unknown): site is ISite {
  // Guard clause: early return for invalid input
  if (!site || typeof site !== "object" || site === null) {
    return false;
  }

  const siteObj = site as Record<string, unknown>;

  // Guard clause: validate required properties exist and have correct types
  // Check id first (most likely to be missing or invalid)
  if (typeof siteObj.id !== "string" || siteObj.id.length === 0) {
    return false;
  }

  // Check title (required but can be empty string)
  if (typeof siteObj.title !== "string") {
    return false;
  }

  // Check url (required and must be non-empty)
  if (typeof siteObj.url !== "string" || siteObj.url.length === 0) {
    return false;
  }

  return true;
}

/**
 * Validates if an array contains valid site objects
 *
 * Checks that the value is an array and all elements are valid site objects.
 *
 * @param sites - The value to validate
 * @returns true if the value is an array of valid sites, false otherwise
 *
 * @example
 * ```typescript
 * const sites = [{ id: '1', title: 'Site 1', url: 'https://...' }];
 * isValidSitesArray(sites); // Returns: true
 * isValidSitesArray([]); // Returns: true (empty array is valid)
 * isValidSitesArray(null); // Returns: false
 * ```
 */
export function isValidSitesArray(sites: unknown): sites is ISite[] {
  // Consistent validation pattern: early return for invalid input
  if (!Array.isArray(sites)) {
    return false;
  }

  // Check all elements are valid sites
  return sites.every((site: unknown): boolean => isValidSite(site));
}

/**
 * Validates if a value is a valid user ID string
 *
 * Checks that the value is a non-empty string that can be used as a user identifier.
 *
 * @param userId - The value to validate
 * @returns true if the value is a valid user ID, false otherwise
 *
 * @example
 * ```typescript
 * isValidUserId('user@domain.com'); // Returns: true
 * isValidUserId(''); // Returns: false
 * isValidUserId(null); // Returns: false
 * ```
 */
export function isValidUserId(userId: unknown): userId is string {
  return isNonEmptyString(userId);
}

/**
 * Validates if a value is a plain object (not null, not array, not Date, etc.)
 *
 * @param value - The value to validate
 * @returns true if the value is a plain object, false otherwise
 *
 * @example
 * ```typescript
 * isPlainObject({}); // Returns: true
 * isPlainObject([]); // Returns: false
 * isPlainObject(null); // Returns: false
 * isPlainObject(new Date()); // Returns: false
 * ```
 */
export function isPlainObject(
  value: unknown
): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") {
    return false;
  }

  // Check if it's not an array
  if (Array.isArray(value)) {
    return false;
  }

  // Check if it's not a Date
  if (value instanceof Date) {
    return false;
  }

  // Check if it's not a RegExp
  if (value instanceof RegExp) {
    return false;
  }

  // Check if constructor is Object (plain object)
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

/**
 * Validates if a value is a valid user settings object
 *
 * Performs runtime validation to ensure the object has the required properties
 * of an IUserSettings interface with correct types.
 *
 * @param settings - The value to validate
 * @returns true if the value is a valid user settings object, false otherwise
 *
 * @example
 * ```typescript
 * const settings = { showFullUrl: true, showPartialUrl: false, showDescription: true, openInNewTab: false };
 * isValidUserSettings(settings); // Returns: true
 * isValidUserSettings({}); // Returns: false
 * ```
 */
export function isValidUserSettings(
  settings: unknown
): settings is IUserSettings {
  if (!isPlainObject(settings)) {
    return false;
  }

  const settingsObj = settings as Record<string, unknown>;

  // Check all required properties exist and have correct types
  return (
    typeof settingsObj.showFullUrl === "boolean" &&
    typeof settingsObj.showPartialUrl === "boolean" &&
    typeof settingsObj.showDescription === "boolean" &&
    typeof settingsObj.openInNewTab === "boolean"
  );
}

/**
 * Validates if a value is a valid string array
 *
 * @param value - The value to validate
 * @returns true if the value is an array of strings, false otherwise
 *
 * @example
 * ```typescript
 * isValidStringArray(['a', 'b', 'c']); // Returns: true
 * isValidStringArray([1, 2, 3]); // Returns: false
 * isValidStringArray([]); // Returns: true (empty array is valid)
 * ```
 */
export function isValidStringArray(value: unknown): value is string[] {
  // Consistent validation pattern: early return for invalid input
  if (!Array.isArray(value)) {
    return false;
  }

  // Consistent validation pattern: check all elements match expected type
  return value.every((item: unknown): boolean => typeof item === "string");
}

/**
 * Validates if a value is a function
 *
 * @param value - The value to validate
 * @returns true if the value is a function, false otherwise
 *
 * @example
 * ```typescript
 * isValidFunction(() => {}); // Returns: true
 * isValidFunction('not a function'); // Returns: false
 * ```
 */
export function isValidFunction(
  value: unknown
): value is (...args: unknown[]) => unknown {
  return typeof value === "function";
}

/**
 * Type guard to check if a string is a valid SiteId
 *
 * Validates that the value is a non-empty string that can be safely used as a SiteId.
 * This is used before creating branded SiteId types to ensure type safety.
 *
 * @param value - The value to validate
 * @returns true if the value is a valid SiteId candidate, false otherwise
 *
 * @example
 * ```typescript
 * if (isValidSiteIdCandidate(siteIdString)) {
 *   const siteId = siteIdString as SiteId; // Safe assertion
 * }
 * ```
 */
export function isValidSiteIdCandidate(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

/**
 * Type guard to check if a string is a valid WebId
 *
 * Validates that the value is a non-empty string that can be safely used as a WebId.
 * This is used before creating branded WebId types to ensure type safety.
 *
 * @param value - The value to validate
 * @returns true if the value is a valid WebId candidate, false otherwise
 *
 * @example
 * ```typescript
 * if (isValidWebIdCandidate(webIdString)) {
 *   const webId = webIdString as WebId; // Safe assertion
 * }
 * ```
 */
export function isValidWebIdCandidate(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

/**
 * Safely creates a SiteId branded type from a string
 *
 * Validates the input and creates a SiteId branded type. Returns an empty
 * SiteId if validation fails. This function provides type safety by ensuring
 * only validated strings are used as SiteId, preventing accidental mixing
 * with WebId or other string types.
 *
 * @param value - The string value to convert to SiteId
 * @returns A SiteId branded type (empty string if validation fails)
 *
 * @example
 * ```typescript
 * const siteId = createSiteId('12345678-1234-1234-1234-123456789012');
 * // Returns: SiteId type
 *
 * const invalidId = createSiteId('');
 * // Returns: '' as SiteId (empty but valid SiteId type)
 * ```
 */
export function createSiteId(value: string): SiteId {
  return (isValidSiteIdCandidate(value) ? value : "") as SiteId;
}

/**
 * Safely creates a WebId branded type from a string
 *
 * Validates the input and creates a WebId branded type. Returns undefined
 * if validation fails. This function provides type safety by ensuring
 * only validated strings are used as WebId, preventing accidental mixing
 * with SiteId or other string types.
 *
 * @param value - The string value to convert to WebId
 * @returns A WebId branded type or undefined if validation fails
 *
 * @example
 * ```typescript
 * const webId = createWebId('12345678-1234-1234-1234-123456789012');
 * // Returns: WebId type
 *
 * const invalidId = createWebId('');
 * // Returns: undefined
 * ```
 */
export function createWebId(value: string): WebId | undefined {
  return isValidWebIdCandidate(value) ? (value as WebId) : undefined;
}
