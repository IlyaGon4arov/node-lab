import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { configureApp } from "./configure-app.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const { port, logger } = configureApp(app);
  await app.listen(port, () => logger.log(`App is started on port ${port}`));
}
await bootstrap();
