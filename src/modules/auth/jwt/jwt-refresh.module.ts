import { Inject, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { EnvNames } from "../../../shared/index.js";

const JWT_REFRESH = Symbol("JWT_REFRESH");
export const InjectRefresh = () => Inject(JWT_REFRESH);

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow(EnvNames.RefreshJwtSecret),
        signOptions: { expiresIn: config.getOrThrow(EnvNames.RefreshJwtTtl) },
      }),
    }),
  ],
  providers: [{ provide: JWT_REFRESH, useExisting: JwtService }],
  exports: [JWT_REFRESH],
})
export class JwtRefreshModule {}
