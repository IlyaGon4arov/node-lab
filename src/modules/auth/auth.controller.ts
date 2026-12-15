import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import {
  type RegisterRequestBody,
  type LoginRequestBody,
  type LoginResponseBody,
  loginRequestBodySchema,
  registerRequestBodySchema,
  RefreshResponseBody,
} from "./dto/index.js";
import type { JwtRefreshPayload } from "./types/index.js";
import { Auth, Refresh, RefreshPayload, User } from "./decorators/index.js";
import type { UserPayload } from "./auth.type.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("/register")
  async register(
    @Body({ schema: registerRequestBodySchema }) body: RegisterRequestBody,
  ): Promise<void> {
    await this.authService.register(body);
  }

  @Post("/login")
  async login(
    @Body({ schema: loginRequestBodySchema }) body: LoginRequestBody,
  ): Promise<LoginResponseBody> {
    const { access, refresh } = await this.authService.login(body);
    return {
      access: {
        token: access.token,
        expiresAt: access.expiresAt.toString(),
      },
      refresh: {
        token: refresh.token,
        expiresAt: refresh.expiresAt.toString(),
      },
    };
  }

  @Refresh()
  @Post("/refresh")
  async refresh(@RefreshPayload() refreshPayload: JwtRefreshPayload): Promise<RefreshResponseBody> {
    const { access, refresh } = await this.authService.refresh(refreshPayload);
    return {
      access: {
        token: access.token,
        expiresAt: access.expiresAt.toString(),
      },
      refresh: {
        token: refresh.token,
        expiresAt: refresh.expiresAt.toString(),
      },
    };
  }

  @Auth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("/logout")
  async logout(@User() user: UserPayload): Promise<void> {
    await this.authService.logout(user);
  }
}
