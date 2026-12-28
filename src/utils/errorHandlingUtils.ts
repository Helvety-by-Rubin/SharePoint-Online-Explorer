/**
 * Error context formatting for log messages
 */

function maskUserIdentifier(userId: string): string {
  const trimmed = userId.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex > 1) {
    const local = trimmed.slice(0, atIndex);
    const domain = trimmed.slice(atIndex + 1);
    return `${local.slice(0, 2)}***@${domain}`;
  }
  if (trimmed.length <= 3) {
    return "***";
  }
  return `${trimmed.slice(0, 3)}***`;
}

/**
 * Formats error context consistently across the application
 *
 * @param operation - Name of the operation that failed
 * @param userId - User ID the operation ran for (masked in the result)
 * @returns Formatted error context string
 *
 * @example
 * ```typescript
 * formatErrorContext('Initializing SettingsService', 'user@domain.com');
 * // Returns: "Initializing SettingsService for user: us***@domain.com"
 * ```
 */
export function formatErrorContext(operation: string, userId: string): string {
  return `${operation} for user: ${maskUserIdentifier(userId)}`;
}
