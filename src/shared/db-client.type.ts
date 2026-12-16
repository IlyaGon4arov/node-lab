import { Transaction } from "@nestjs-cls/transactional";
import { TransactionalAdapterDrizzleOrm } from "@nestjs-cls/transactional-adapter-drizzle-orm";
import { NodePgDatabase } from "drizzle-orm/node-postgres";

export type Database = Transaction<TransactionalAdapterDrizzleOrm<NodePgDatabase>>;
