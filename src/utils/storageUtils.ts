/**
 * Shared browser storage utility functions
 *
 * Provides safe, consistent storage operations with error handling.
 * These utilities handle common storage errors (QuotaExceededError, access denied, etc.)
 * and provide consistent error logging.
 */

import { logError } from "./errorUtils";

const LOG_SOURCE = "storageUtils";

type StorageArea = "localStorage" | "sessionStorage";

/**
 * Safely get an item from browser storage
 *
 * Retrieves a value from browser storage and parses it as JSON. Returns undefined if the
 * item doesn't exist or if an error occurs during retrieval or parsing.
 *
 * @param key - The storage key to retrieve
 * @param area - Storage to read from (default: localStorage)
 * @returns Parsed value from storage, or undefined if not found or on error
 * @throws Never throws - returns undefined on error (errors are caught and logged)
 *
 * @example
 * ```typescript
 * import { IUserSettings } from '../services/SettingsService';
 * import { logInfo } from './errorUtils';
 *
 * // Get settings from localStorage
 * const settings = getStorageItem<IUserSettings>('my-settings');
 * if (settings) {
 *   // Use settings - TypeScript knows this is IUserSettings
 *   logInfo('SettingsService', `Loaded settings: showFullUrl=${settings.showFullUrl}`);
 * } else {
 *   // Settings not found or invalid - use defaults
 *   logInfo('SettingsService', 'No settings found, using defaults');
 * }
 * ```
 */
export function getStorageItem<T>(
  key: string,
  area: StorageArea = "localStorage"
): T | undefined {
  try {
    const stored = window[area].getItem(key);
    if (!stored) {
      return undefined;
    }
    return JSON.parse(stored) as T;
  } catch (error: unknown) {
    logError(LOG_SOURCE, error, "Error getting storage item");
    return undefined;
  }
}

/**
 * Safely set an item in browser storage
 *
 * Stores a value in browser storage as JSON. Handles errors like QuotaExceededError
 * and logs them appropriately.
 *
 * @param key - The storage key to store the value under
 * @param value - The value to store (will be JSON stringified)
 * @param area - Storage to write to (default: localStorage)
 * @returns true if successful, false if an error occurred
 * @throws Never throws - returns false on error (errors are caught and logged)
 *
 * @example
 * ```typescript
 * import { IUserSettings } from '../services/SettingsService';
 *
 * // Save settings to localStorage
 * const settings: IUserSettings = {
 *   showFullUrl: true,
 *   showPartialUrl: false,
 *   showDescription: true,
 *   openInNewTab: false
 * };
 *
 * import { logError } from './errorUtils';
 *
 * const success = setStorageItem<IUserSettings>('my-settings', settings);
 * if (!success) {
 *   // Handle storage failure (e.g., quota exceeded)
 *   logError('SettingsService', new Error('Failed to save settings'), 'setStorageItem');
 * }
 * ```
 */
export function setStorageItem<T>(
  key: string,
  value: T,
  area: StorageArea = "localStorage"
): boolean {
  try {
    const serialized = JSON.stringify(value);
    window[area].setItem(key, serialized);
    return true;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error && error.name === "QuotaExceededError"
        ? "Storage quota exceeded - cannot save item"
        : "Error saving storage item";
    logError(LOG_SOURCE, error, errorMessage);
    return false;
  }
}

/**
 * Safely remove an item from browser storage
 *
 * Removes a value from browser storage. Handles errors gracefully.
 *
 * @param key - The storage key to remove
 * @param area - Storage to remove from
 * @returns true if successful, false if an error occurred
 * @throws Never throws - returns false on error (errors are caught and logged)
 *
 * @example
 * ```typescript
 * removeStorageItem('my-settings');
 * ```
 */
export function removeStorageItem(
  key: string,
  area: StorageArea = "localStorage"
): boolean {
  try {
    window[area].removeItem(key);
    return true;
  } catch (error: unknown) {
    logError(LOG_SOURCE, error, "Error removing storage item");
    return false;
  }
}
