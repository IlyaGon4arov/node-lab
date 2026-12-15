import { Injectable } from "@nestjs/common";
import { ConflictError } from "../../../common/index.js";
import { InjectTransaction, Transactional } from "@nestjs-cls/transactional";
import { type Database, getFirstOrThrow, PgErrorCode } from "../../../shared/index.js";
import { votes } from "../../../database/schema.js";
import { DrizzleQueryError } from "drizzle-orm";

@Injectable()
export class VotesRepository {
  constructor(@InjectTransaction() private readonly database: Database) {}

  @Transactional()
  async create(vote: Omit<typeof votes.$inferInsert, "createdAt">) {
    try {
      const result = await this.database.insert(votes).values(vote).returning();
      return getFirstOrThrow(result);
    } catch (error: unknown) {
      if (
        error instanceof DrizzleQueryError &&
        (error.cause as { code?: string })?.code === PgErrorCode.UniqueConstraint
      ) {
        throw new ConflictError("This vote is already exists");
      }
      throw error;
    }
  }
}
