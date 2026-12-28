/**
 * Error with a message that can be shown to the user
 */
export class AppError extends Error {
  /** Technical cause, for logging only */
  public readonly originalError?: unknown;

  /**
   * Creates a new AppError instance
   *
   * @param message - User-friendly error message
   * @param originalError - Technical cause of this error (optional)
   */
  constructor(message: string, originalError?: unknown) {
    super(message);
    // Required for instanceof to work with the ES5 compile target
    Object.setPrototypeOf(this, AppError.prototype);
    this.name = "AppError";
    this.originalError = originalError;
  }
}
