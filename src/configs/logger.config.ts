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

      quietReqLogger: true,

      redact: ["req.headers.authorization", "req.headers.cookie"],

      transport: isProd ? undefined : { target: "pino-pretty", options: { singleLine: true } },
    },
  };
}
