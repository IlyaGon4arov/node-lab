import { InjectTransaction, Transactional } from "@nestjs-cls/transactional";
import { Injectable } from "@nestjs/common";
import type { Database } from "../../../shared/index.js";
import { petitions, users, votes } from "../../../database/schema.js";
import { and, desc, eq, exists, lt, sql } from "drizzle-orm";

export interface Paginated {
  cursor?: string;
  limit: number;
}

@Injectable()
export class PetitionsQuery {
  constructor(@InjectTransaction() private readonly database: Database) {}

  @Transactional()
  async getById({ id, userId }: { id: string; userId?: string }) {
    const result = await this.selectPetition(userId).where(eq(petitions.id, id)).limit(1);
    return result[0] ? result[0] : null;
  }

  @Transactional()
  async getMany({
    limit,
    cursor,
    userId,
    authorId,
  }: Paginated & { userId?: string; authorId?: string }) {
    const result = await this.selectPetition(userId)
      .where(
        and(
          cursor ? lt(petitions.id, cursor) : undefined,
          authorId ? eq(petitions.userId, authorId) : undefined,
        ),
      )
      .orderBy(desc(petitions.id))
      .limit(limit + 1);

    const hasMore = result.length > limit;
    const items = hasMore ? result.slice(0, limit) : result;
    return { items, nextCursor: hasMore ? items.at(-1)!.id : null };
  }

  private selectPetition(userId?: string) {
    const voted = userId
      ? exists(
          this.database
            .select({ one: sql`1` })
            .from(votes)
            .where(and(eq(votes.petitionId, petitions.id), eq(votes.userId, userId))),
        )
      : sql<null>`null`;

    return this.database
      .select({
        id: petitions.id,
        title: petitions.title,
        description: petitions.description,
        author: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          middleName: users.middleName,
        },
        votes:
          sql<number>`(select count(*) from ${votes} where ${votes.petitionId} = ${petitions.id})`.mapWith(
            Number,
          ),
        voted: sql<boolean | null>`${voted}`,
        createdAt: petitions.createdAt,
      })
      .from(petitions)
      .innerJoin(users, eq(petitions.userId, users.id))
      .$dynamic();
  }
}
