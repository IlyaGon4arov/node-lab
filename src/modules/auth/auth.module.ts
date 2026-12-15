import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { UsersModule } from "../users/index.js";
import { SessionsRepository, SessionsCronService } from "./sessions/index.js";
import { JwtAccessModule, JwtRefreshModule } from "./jwt/index.js";

@Module({
  imports: [UsersModule, JwtAccessModule, JwtRefreshModule],
  controllers: [AuthController],
  providers: [AuthService, SessionsRepository, SessionsCronService],
})
export class AuthModule {}
