import { Module, StandardSchemaValidationPipe } from "@nestjs/common";
import { HealthController } from "./health.controller.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";
import { loggerConfig } from "./configs/index.js";
import { AuthModule, PetitionsModule, UsersModule } from "./modules/index.js";
import { APP_FILTER, APP_PIPE } from "@nestjs/core";
import { GlobalFilter } from "./common/index.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRootAsync({ inject: [ConfigService], useFactory: loggerConfig }),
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
