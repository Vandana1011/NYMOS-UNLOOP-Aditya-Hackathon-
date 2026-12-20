export interface ApiErrorPayload {
  status: number;
  code:
    | "UNAUTHENTICATED"
    | "FORBIDDEN"
    | "RATE_LIMITED"
    | "NETWORK_ERROR"
    | "TIMEOUT"
    | "NOT_CONFIGURED"
    | "SERVER_ERROR"
    | "UNKNOWN";
  message: string;
  retryAfterSeconds?: number;
}

export class ApiError extends Error {
  status: number;
  code: ApiErrorPayload["code"];
  retryAfterSeconds?: number;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.status = payload.status;
    this.code = payload.code;
    this.retryAfterSeconds = payload.retryAfterSeconds;
  }
}

/**
 * Placeholder map of endpoints to be finalized jointly with the backend team.
 * Do NOT assume final server URLs without backend sign-off (ADR-017).
 */
export interface BackendContractMap {
  authLogin: string;
  authRegister: string;
  authLogout: string;
  authMe: string;
  investigateScreenshot: string;
  investigateUrl: string;
  investigateText: string;
  evidenceLookup: string;
  priceHistory: string;
  reviewAnalysis: string;
  influenceDiary: string;
  savedReports: string;
  activityStats: string;
  adminEvaluation: string;
  adminAuditLogs: string;
  adminPerformance: string;
}
