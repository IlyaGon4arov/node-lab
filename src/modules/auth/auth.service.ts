import { Injectable } from "@nestjs/common";
import { UsersService } from "../users/index.js";
import { hash, verify } from "argon2";
import { InjectAccess, InjectRefresh } from "./jwt/index.js";
import type { JwtAccessPayload, JwtRefreshPayload } from "./types/index.js";
import { SessionsRepository } from "./sessions/index.js";
import { ConfigService } from "@nestjs/config";
import ms, { StringValue } from "ms";
import { EnvNames } from "../../shared/env-names.constant.js";
import { JwtService } from "@nestjs/jwt";
import { randomUUIDv7 } from "crypto";
import { InternalError, UnauthenticatedError } from "../../common/index.js";
import { users } from "../../database/schema.js";

interface Tokens {
  access: {
    token: string;
    expiresAt: Temporal.Instant;
  };
  refresh: {
    token: string;
    expiresAt: Temporal.Instant;
  };
}

@Injectable()
export class AuthService {
  static readonly SECONDS_IN_MINUTE = 1000;
  static readonly SESSION_ABSOLUTE_TTL_MS = ms("90d");

  private readonly accessTtlMs: number;
  private readonly refreshTtlMs: number;

  constructor(
    private readonly usersService: UsersService,
    private readonly sessionRepository: SessionsRepository,
    @InjectAccess() private readonly jwtAccess: JwtService,
    @InjectRefresh() private readonly jwtRefresh: JwtService,
    configService: ConfigService,
  ) {
    this.accessTtlMs = ms(configService.getOrThrow<StringValue>(EnvNames.AccessJwtTtl));
    this.refreshTtlMs = ms(configService.getOrThrow<StringValue>(EnvNames.RefreshJwtTtl));
  }

  async register(
    request: Omit<typeof users.$inferInsert, "passwordHash" | "id" | "createdAt" | "updatedAt"> & {
      password: string;
    },
  ) {
    const passwordHash = await hash(request.password);
    const user = await this.usersService.create({ ...request, passwordHash });
    return { user };
  }

  async login({ email, password }: { email: string; password: string }): Promise<Tokens> {
    const user = await this.usersService.findByEmail({ email });
    const passwordsMatch = await verify(user.passwordHash, password);

    if (!passwordsMatch) {
      throw new UnauthenticatedError("Passwords are not match");
    }

    // jwt`s
    const now = Temporal.Now.instant();
    const tokens = await this.formAndSignTokens({ userId: user.id });

    const session = await this.sessionRepository.create({
      userId: user.id,
      expiresAt: now.add({ milliseconds: tokens.refreshTtlMs }),
      absoluteExpiresAt: now.add({
        milliseconds: AuthService.SESSION_ABSOLUTE_TTL_MS,
      }),
    });

    return {
      access: {
        token: tokens.accessToken,
        expiresAt: now.add({ milliseconds: this.accessTtlMs }),
      },
      refresh: {
        token: tokens.refreshToken,
        expiresAt: session.expiresAt,
      },
    };
  }

  async refresh(refreshPayload: JwtRefreshPayload): Promise<Tokens> {
    const session = await this.sessionRepository.find({
      familyId: refreshPayload.familyId,
      userId: refreshPayload.userId,
      refreshJti: refreshPayload.jti,
    });

    if (!session) {
      throw new UnauthenticatedError("Session is not found");
    }

    const now = Temporal.Now.instant();

    if (
      Temporal.Instant.compare(session.expiresAt, now) <= 0 ||
      Temporal.Instant.compare(session.absoluteExpiresAt, now) <= 0
    ) {
      throw new UnauthenticatedError("Refresh token is expired");
    }

    // jwt`s
    const refreshTtlMs = Math.min(
      this.refreshTtlMs,
      session.absoluteExpiresAt.epochMilliseconds - now.epochMilliseconds,
    );

    const tokens = await this.formAndSignTokens({
      userId: refreshPayload.userId,
      familyId: refreshPayload.familyId,
      refreshTtlMs,
    });

    const updated = await this.sessionRepository.update({
      familyId: tokens.familyId,
      refreshJti: tokens.refreshJti,
      expiresAt: now.add({ milliseconds: tokens.refreshTtlMs }),
    });

    if (!updated) {
      throw new InternalError();
    }

    return {
      access: {
        token: tokens.accessToken,
        expiresAt: now.add({ milliseconds: this.accessTtlMs }),
      },
      refresh: {
        token: tokens.refreshToken,
        expiresAt: updated.expiresAt,
      },
    };
  }

  async logout(user: JwtAccessPayload) {
    await this.sessionRepository.remove({ familyId: user.familyId });
  }

  private async formAndSignTokens({
    userId,
    familyId,
    refreshTtlMs,
  }: {
    userId: string;
    familyId?: string;
    refreshTtlMs?: number;
  }) {
    const refreshJti = randomUUIDv7();
    const valuedFamilyId = familyId ?? randomUUIDv7();

    const accessPayload: JwtAccessPayload = { userId: userId, familyId: valuedFamilyId };
    const refreshPayload: JwtRefreshPayload = {
      userId: userId,
      jti: refreshJti,
      familyId: valuedFamilyId,
    };
    const valuedRefreshTtlMs = refreshTtlMs ?? this.refreshTtlMs;

    const accessToken = await this.jwtAccess.signAsync(accessPayload);
    const refreshToken = await this.jwtRefresh.signAsync(refreshPayload, {
      expiresIn: valuedRefreshTtlMs / AuthService.SECONDS_IN_MINUTE,
    });

    return {
      accessToken,
      refreshToken,
      refreshJti,
      familyId: valuedFamilyId,
      refreshTtlMs: valuedRefreshTtlMs,
    };
  }
}
