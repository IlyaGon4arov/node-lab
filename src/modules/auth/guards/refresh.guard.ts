import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRefresh } from "../jwt/index.js";
import { UnauthenticatedError } from "../../../common/index.js";
import { extractBearer } from "./extract-bearer.util.js";
import type { Request } from "express";
import type { JwtRefreshPayload } from "../types/token-payloads.type.js";

@Injectable()
export class JwtRefreshGuard implements CanActivate {
  constructor(@InjectRefresh() private readonly jwt: JwtService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const token = extractBearer(req);

    if (!token) throw new UnauthenticatedError("Refresh token is missing");

    try {
      req.refresh = await this.jwt.verifyAsync<JwtRefreshPayload>(token);
    } catch {
      throw new UnauthenticatedError("Refresh token is invalid or expired");
    }

    return true;
  }
}
