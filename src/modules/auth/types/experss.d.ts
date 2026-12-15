import type { JwtAccessPayload, JwtRefreshPayload } from "./token-payloads.type.ts";

declare global {
  namespace Express {
    interface Request {
      user?: JwtAccessPayload;
      refresh?: JwtRefreshPayload;
    }
  }
}
