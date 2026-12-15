import { ConfigService } from "@nestjs/config";
import { Params } from "nestjs-pino";
import { EnvNames, NodeEnv } from "../shared/index.js";
import { randomUUID } from "crypto";

export function loggerConfig(configService: ConfigService): Params {
  const isProd = configService.getOrThrow<NodeEnv>(EnvNames.NodeEnv) === NodeEnv.Production;
  return {
    pinoHttp: {
      level: isProd ? "info" : "debug",

      genReqId: (req, res) => {
        const incoming = req.headers["x-request-id"];
        const id = typeof incoming === "string" ? incoming : randomUUID();
        res.setHeader("x-request-id", id);
        return id;
      },

      serializers: {
        req: (req) => ({
          method: req.method,
          url: req.url.split("?")[0],
          query: Object.keys(req.query ?? {}).length ? req.query : undefined,
          body: req.raw.body,
        }),
        res: (res) => ({
          statusCode: res.statusCode,
          error:
            res.raw.locals.errorName || res.raw.locals.errorMessage
              ? {
                  name: res.raw.locals.errorName,
                  message: res.raw.locals.errorMessage,
                }
              : undefined,
        }),
      },

      quietReqLogger: true,

      redact: [
        "req.headers.authorization",
        "req.headers.cookie",
        "req.body.password",
        "req.body.refreshToken",
      ],

      transport: isProd ? undefined : { target: "pino-pretty" },
    },
  };
}
