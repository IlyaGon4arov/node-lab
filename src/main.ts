import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { ConfigService } from "@nestjs/config";
import { Logger } from "nestjs-pino";
import { EnvNames, NodeEnv } from "./shared/index.js";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  const logger = app.get(Logger);
  app.useLogger(logger);

  const config = app.get(ConfigService);

  if (config.getOrThrow<NodeEnv>(EnvNames.NodeEnv) !== NodeEnv.Production) {
    const swaggerConfig = new DocumentBuilder().setTitle("Petitions API").addBearerAuth().build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup("docs", app, document);
  }

  const port = config.getOrThrow<number>(EnvNames.Port);
  await app.listen(port, () => logger.log(`App is started on port ${port}`));
}
await bootstrap();
