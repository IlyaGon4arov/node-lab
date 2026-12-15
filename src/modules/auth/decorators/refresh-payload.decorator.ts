import type { Request } from "express";
import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export const RefreshPayload = createParamDecorator((_: any, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest<Request>();
  return req.refresh;
});
