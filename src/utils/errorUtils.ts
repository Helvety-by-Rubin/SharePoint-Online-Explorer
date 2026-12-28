import { Log } from "@microsoft/sp-core-library";

/**
 * Extracts an error message from an unknown error type
 *
 * Safely extracts a string message from various error types:
 * - Error instances: returns error.message
 * - Strings: returns the string as-is
 * - Other types: converts to string using String()
 *
 * @param error - The error object (can be Error, string, or unknown type)
 * @returns A string representation of the error message
 * @throws Never throws - always returns a string
 *
 * @example
 * ```typescript
 * try {
 *   // some code
 * } catch (err: unknown) {
 *   const message = extractErrorMessage(err);
 *   logError('Component', err, 'Operation failed');
 * }
 * ```
 */
export function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message || "Unknown error";
  }
  if (typeof error === "string") {
    return error;
  }
  if (error === null || error === undefined) {
    return "Unknown error";
  }
  return String(error);
}

/**
 * Redacts likely sensitive values from log messages.
 */
function sanitizeLogMessage(message: string): string {
  return message
    .replace(/https?:\/\/[^\s)]+/gi, "[redacted-url]")
    .replace(/sig=[^&\s]+/gi, "sig=[redacted]")
    .replace(/accesskey[^,\s]*/gi, "accessKey=[redacted]");
}

/**
 * Logs an error using SPFx Log utility with consistent formatting
 *
 * Formats and logs errors consistently across the application. Handles various
 * error types (Error instances, strings, unknown types) and extracts meaningful
 * messages for logging.
 *
 * @param source - The source/component name where the error occurred
 * @param error - The error object (can be Error, string, or unknown type)
 * @param context - Optional context information about where the error occurred
 * @throws Never throws - all errors are caught internally
 *
 * @example
 * ```typescript
 * try {
 *   // some operation
 * } catch (err: unknown) {
 *   logError('ComponentName', err, 'Operation failed');
 * }
 * ```
 */
export function logError(
  source: string,
  error: unknown,
  context?: string
): void {
  const errorMessage = sanitizeLogMessage(extractErrorMessage(error));
  const contextMessage = context
    ? sanitizeLogMessage(`${context}: ${errorMessage}`)
    : errorMessage;
  let errorObj: Error;

  if (error instanceof Error) {
    errorObj = new Error(contextMessage);
    errorObj.name = error.name;
    errorObj.stack = error.stack;
  } else {
    errorObj = new Error(contextMessage);
  }

  // Log.error signature: Log.error(source, error)
  Log.error(source, errorObj);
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
