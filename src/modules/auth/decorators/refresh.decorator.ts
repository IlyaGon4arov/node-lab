import { applyDecorators, UseGuards } from "@nestjs/common";
import { JwtRefreshGuard } from "../guards/refresh.guard.js";
import { ApiBearerAuth } from "@nestjs/swagger";

export const Refresh = () => applyDecorators(UseGuards(JwtRefreshGuard), ApiBearerAuth("refresh"));
