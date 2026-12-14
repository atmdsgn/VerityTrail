export type AppErrorCode =
  | "AUTH_REQUIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "ORDER_NOT_CONFIRMED"
  | "CONTEXT_MISMATCH"
  | "VERSION_INCOMPLETE"
  | "SAME_VERSION"
  | "EMPTY_COLLECTION"
  | "REVISION_CONFLICT"
  | "EVIDENCE_UNVERIFIABLE"
  | "UNKNOWN";

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(
    code: AppErrorCode,
    message: string,
    status = 400,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function errorFromCode(code: string | undefined, fallback: string) {
  const known = new Set<AppErrorCode>([
    "AUTH_REQUIRED",
    "FORBIDDEN",
    "NOT_FOUND",
    "ORDER_NOT_CONFIRMED",
    "CONTEXT_MISMATCH",
    "VERSION_INCOMPLETE",
    "SAME_VERSION",
    "EMPTY_COLLECTION",
    "REVISION_CONFLICT",
    "EVIDENCE_UNVERIFIABLE",
  ]);

  return new AppError(
    known.has(code as AppErrorCode) ? (code as AppErrorCode) : "UNKNOWN",
    fallback,
  );
}
