import { createDiagnostic } from "./errorHandlingUtils";
import { Log } from "@microsoft/sp-core-library";

/**
 * Redacts likely sensitive values from log messages.
 */
function sanitizeLogMessage(message: string): string {
  return message
    .replace(/https?:\/\/[^\s)]+/gi, "[redacted-url]")
    .replace(/sig=[^&\s]+/gi, "sig=[redacted]")
    .replace(/accesskey[^,\s]*/gi, "accessKey=[redacted]");
}

/** Keep only the operation and a fixed category. Exceptions can contain tenant data. */
export function logError(
  source: string,
  error: unknown,
  context: string
): void {
  Log.error(source, createDiagnostic(error, sanitizeLogMessage(context)));
}

/**
 * Logs a warning using SPFx Log utility with consistent formatting
 *
 * Note: Log.warn requires a ServiceScope, so we use Log.info for warnings when scope is not available.
 * Warnings are prefixed with [WARNING] for easy identification in logs.
 *
 * @param source - The source/component name where the warning occurred
 * @param message - The warning message
 * @param context - Optional context information about where the warning occurred
 * @throws Never throws - all errors are caught internally
 *
 * @example
 * ```typescript
 * if (someCondition) {
 *   logWarning('ComponentName', 'Unexpected condition detected', 'Operation context');
 * }
 * ```
 */
export function logWarning(
  source: string,
  message: string,
  context?: string
): void {
  const contextMessage = sanitizeLogMessage(
    context ? `${context}: ${message}` : message
  );
  // Log.warn requires ServiceScope which we don't have in utility functions
  // Using Log.info with [WARNING] prefix as alternative
  Log.info(source, `[WARNING] ${contextMessage}`);
}

/**
 * Logs an info message using SPFx Log utility with consistent formatting
 *
 * Use this for informational messages that don't indicate errors or warnings.
 * Useful for debugging and tracking application flow.
 *
 * @param source - The source/component name where the info occurred
 * @param message - The info message
 * @param context - Optional context information
 * @throws Never throws - all errors are caught internally
 *
 * @example
 * ```typescript
 * logInfo('ComponentName', 'Operation completed successfully', 'User action');
 * ```
 */
export function logInfo(
  source: string,
  message: string,
  context?: string
): void {
  const contextMessage: string = sanitizeLogMessage(
    context ? `${context}: ${message}` : message
  );
  Log.info(source, contextMessage);
}
