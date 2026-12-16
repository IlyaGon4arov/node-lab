import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectAccess } from "../jwt/index.js";
import { UnauthenticatedError } from "../../../common/index.js";
import { extractBearer } from "./extract-bearer.util.js";
import type { Request } from "express";
import type { JwtAccessPayload } from "../types/token-payloads.type.js";

@Injectable()
export class JwtAccessGuard implements CanActivate {
  constructor(@InjectAccess() private readonly jwt: JwtService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const token = extractBearer(req);

    if (!token) throw new UnauthenticatedError("Access token is missing");

    try {
      req.user = await this.jwt.verifyAsync<JwtAccessPayload>(token);
    } catch {
      throw new UnauthenticatedError("Access token is invalid or expired");
    }

    return true;
  }
}
