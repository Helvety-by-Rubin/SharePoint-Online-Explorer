/** Never forward exception messages, names or stacks from the host or tenant. */
export function createDiagnostic(error: unknown, operation: string): Error {
  const diagnostic = new Error(operation);
  diagnostic.name =
    error instanceof TypeError
      ? "TypeError"
      : error instanceof SyntaxError
        ? "SyntaxError"
        : "Error";
  diagnostic.stack = undefined;
  return diagnostic;
}
