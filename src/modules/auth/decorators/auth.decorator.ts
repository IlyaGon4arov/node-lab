import { applyDecorators, UseGuards } from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { JwtAccessGuard } from "../guards/access.guard.js";

export const Auth = () => applyDecorators(UseGuards(JwtAccessGuard), ApiBearerAuth("access"));
