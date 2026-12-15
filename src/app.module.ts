import { Module, StandardSchemaValidationPipe } from "@nestjs/common";
import { HealthController } from "./health.controller.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { LoggerModule, PinoLogger } from "nestjs-pino";
import { drizzleConfig, loggerConfig } from "./configs/index.js";
import { AuthModule, PetitionsModule, UsersModule } from "./modules/index.js";
import { APP_FILTER, APP_PIPE } from "@nestjs/core";
import { GlobalFilter } from "./common/index.js";
import { DrizzleModule } from "@nestjs/drizzle";
import { ClsModule } from "nestjs-cls";
import { clsConfig } from "./configs/cls.config.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRootAsync({ inject: [ConfigService], useFactory: loggerConfig }),
    DrizzleModule.forRootAsync({ inject: [ConfigService, PinoLogger], useFactory: drizzleConfig }),
    ClsModule.forRoot(clsConfig),
    // Inner
    AuthModule,
    PetitionsModule,
    UsersModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalFilter,
    },
    {
      provide: APP_PIPE,
      useClass: StandardSchemaValidationPipe,
    },
  ],
})
export class AppModule {}
