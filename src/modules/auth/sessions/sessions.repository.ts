import { Injectable } from "@nestjs/common";
import { type Database, getFirstOrThrow } from "../../../shared/index.js";
import { InjectTransaction, Transactional } from "@nestjs-cls/transactional";
import { sessions } from "../../../database/schema.js";
import { and, eq, lte, or } from "drizzle-orm";

@Injectable()
export class SessionsRepository {
  constructor(@InjectTransaction() private readonly database: Database) {}

  @Transactional()
  async create(
    session: Omit<
      typeof sessions.$inferInsert,
      "familyId" | "refreshJti" | "createdAt" | "updatedAt"
    >,
  ) {
    const result = await this.database.insert(sessions).values(session).returning();
    return getFirstOrThrow(result);
  }

  @Transactional()
  async find({
    familyId,
    userId,
    refreshJti,
  }: {
    familyId: string;
    userId: string;
    refreshJti: string;
  }) {
    const result = await this.database
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.familyId, familyId),
          eq(sessions.userId, userId),
          eq(sessions.refreshJti, refreshJti),
        ),
      )
      .limit(1);
    return result[0] ? result[0] : null;
  }

  @Transactional()
  async update({
    familyId,
    refreshJti,
    expiresAt,
  }: {
    familyId: string;
    refreshJti: string;
    expiresAt: Temporal.Instant;
  }) {
    const result = await this.database
      .update(sessions)
      .set({ refreshJti, expiresAt })
      .where(eq(sessions.familyId, familyId))
      .returning();
    return result[0] ? result[0] : null;
  }

  @Transactional()
  async remove({ familyId }: { familyId: string }) {
    const result = await this.database
      .delete(sessions)
      .where(eq(sessions.familyId, familyId))
      .returning();
    return result[0] ? result[0] : null;
  }

  @Transactional()
  async removeExpired() {
    const now = Temporal.Now.instant();
    await this.database
      .delete(sessions)
      .where(or(lte(sessions.expiresAt, now), lte(sessions.absoluteExpiresAt, now)));
  }
}
