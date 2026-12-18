import { Injectable } from "@nestjs/common";
import { ConflictError } from "../../../common/index.js";
import { InjectTransaction, Transactional } from "@nestjs-cls/transactional";
import { type Database, getFirstOrThrow, PgErrorCode } from "../../../shared/index.js";
import { votes } from "../../../database/schema.js";
import { and, count, DrizzleQueryError, eq, inArray } from "drizzle-orm";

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

  async countByPetitionIds(petitionIds: string[]): Promise<Map<string, number>> {
    if (petitionIds.length === 0) return new Map();

    const rows = await this.database
      .select({ petitionId: votes.petitionId, count: count() })
      .from(votes)
      .where(inArray(votes.petitionId, petitionIds))
      .groupBy(votes.petitionId);

    return new Map(rows.map((row) => [row.petitionId as string, row.count]));
  }

  async findVotedPetitionIds(userId: string, petitionIds: string[]): Promise<Set<string>> {
    if (petitionIds.length === 0) return new Set();

    const rows = await this.database
      .select({ petitionId: votes.petitionId })
      .from(votes)
      .where(and(eq(votes.userId, userId), inArray(votes.petitionId, petitionIds)));

    return new Set(rows.map((row) => row.petitionId as string));
  }
}
