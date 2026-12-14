import { Controller, Get } from "@nestjs/common";

@Controller()
export class HealthController {
  @Get("/health")
  getHello(): string {
    return "Hello World!";
  }

  @Get("/version")
  getVersion() {
    return process.env.GIT_SHA ?? "unknown";
  }
}
