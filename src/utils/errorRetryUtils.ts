// Types
import { AppError } from "./errors";

// Constants
import { TIMEOUTS } from "./constants";

/**
 * Wraps a promise with a timeout to prevent hanging requests
 *
 * @param promise - The promise to wrap with a timeout
 * @param errorMessage - User-friendly message of the timeout error
 * @param timeoutMs - Timeout in milliseconds (defaults to API_REQUEST_TIMEOUT_MS)
 * @returns A promise that rejects with an AppError if the original promise doesn't complete in time
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  errorMessage: string,
  timeoutMs: number = TIMEOUTS.API_REQUEST_TIMEOUT_MS
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_resolve, reject): void => {
    timeoutId = setTimeout((): void => {
      reject(
        new AppError(errorMessage, `Request timed out after ${timeoutMs}ms`)
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
}
