import { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Logger } from "nestjs-pino";
import { NodeEnv } from "./shared/node-env.constant.js";
import { EnvNames } from "./shared/env-names.constant.js";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export function configureApp(app: INestApplication) {
  const logger = app.get(Logger);
  app.useLogger(logger);

  const config = app.get(ConfigService);

  if (config.getOrThrow<NodeEnv>(EnvNames.NodeEnv) !== NodeEnv.Production) {
    const swaggerConfig = new DocumentBuilder().setTitle("Petitions API").addBearerAuth().build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup("docs", app, document);
  }

  const port = config.getOrThrow<number>(EnvNames.Port);
  return { port, logger };
}
