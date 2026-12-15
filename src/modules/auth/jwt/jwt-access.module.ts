import { Global, Inject, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { EnvNames } from "../../../shared/index.js";

const JWT_ACCESS = Symbol("JWT_ACCESS");
export const InjectAccess = () => Inject(JWT_ACCESS);

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow(EnvNames.AccessJwtSecret),
        signOptions: { expiresIn: config.getOrThrow(EnvNames.AccessJwtTtl) },
      }),
    }),
  ],
  providers: [{ provide: JWT_ACCESS, useExisting: JwtService }],
  exports: [JWT_ACCESS],
})
export class JwtAccessModule {}
