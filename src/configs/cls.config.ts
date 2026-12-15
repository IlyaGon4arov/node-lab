import { ClsModuleOptions } from "nestjs-cls";
import { ClsPluginTransactional } from "@nestjs-cls/transactional";
import { TransactionalAdapterDrizzleOrm } from "@nestjs-cls/transactional-adapter-drizzle-orm";
import { getDrizzleToken } from "@nestjs/drizzle";

export const clsConfig: ClsModuleOptions = {
  global: true,
  middleware: { mount: true },
  plugins: [
    new ClsPluginTransactional({
      adapter: new TransactionalAdapterDrizzleOrm({
        drizzleInstanceToken: getDrizzleToken(),
      }),
      enableTransactionProxy: true,
    }),
  ],
};
