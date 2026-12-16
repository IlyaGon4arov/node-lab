import { ConfigService } from "@nestjs/config";
import { DrizzleModuleFactoryOptions } from "@nestjs/drizzle";
import { drizzle } from "drizzle-orm/node-postgres";
import { EnvNames } from "../shared/env-names.constant.js";
import { PinoLogger } from "nestjs-pino";
import { AsyncResource } from "async_hooks";
import { Pool, QueryResult } from "pg";

export function drizzleConfig(
  configService: ConfigService,
  logger: PinoLogger,
): DrizzleModuleFactoryOptions {
  logger.setContext("Database");
  const pool = new Pool({
    connectionString: configService.getOrThrow<string>(EnvNames.DatabaseUrl),
    connectionTimeoutMillis: 5_000,
  });
  addLogging(pool, logger);
  return {
    db: drizzle({ client: pool }),
  };
}

function addLogging(pool: Pool, logger: PinoLogger) {
  pool.on("connect", (client) => {
    const original = client.query.bind(client) as (...args: any[]) => any;

    client.query = ((...args: any[]) => {
      const sql: string | undefined = typeof args[0] === "string" ? args[0] : args[0]?.text;
      const start = performance.now();
      const ms = () => Math.round(performance.now() - start);

      const onOk = (res: QueryResult | undefined) =>
        logger.info({ sql, rows: res?.rowCount ?? undefined, ms: ms() }, "db query ok");
      const onError = (err: unknown) => logger.error({ sql, err, ms: ms() }, "db query failed");

      const last = args.length - 1;
      if (typeof args[last] === "function") {
        const callback = args[last];
        args[last] = AsyncResource.bind((err: Error | null, res: QueryResult) => {
          if (err) onError(err);
          else onOk(res);
          callback(err, res);
        });
        return original(...args);
      }

      const result = original(...args);
      if (result instanceof Promise) {
        result.then(onOk, onError);
      }
      return result;
    }) as typeof client.query;
  });
}
