import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";
import { loggerConfig } from "./configs/index.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRootAsync({ inject: [ConfigService], useFactory: loggerConfig }),
  ],
  controllers: [HealthController],
})
export class AppModule {}
