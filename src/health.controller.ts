import { Controller, Get } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";

@ApiExcludeController()
@Controller()
export class HealthController {
  @Get("/health")
  getHello(): string {
    return "Hello World!";
  }

  @Get("/version")
  getVersion() {
    return { sha: process.env.RENDER_GIT_COMMIT ?? process.env.GIT_SHA ?? "unknown" };
  }
}
