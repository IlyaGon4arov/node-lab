import { InjectTransaction, Transactional } from "@nestjs-cls/transactional";
import { Injectable } from "@nestjs/common";
import type { Database } from "../../../shared/index.js";
import { petitions, users } from "../../../database/schema.js";
import { and, desc, eq, lt } from "drizzle-orm";
import { VotesService } from "../../../libs/votes/index.js";

export interface Paginated {
  cursor?: string;
  limit: number;
}

@Injectable()
export class PetitionsQuery {
  constructor(
    @InjectTransaction() private readonly database: Database,
    private readonly votesService: VotesService,
  ) {}

  @Transactional()
  async getById({ id, userId }: { id: string; userId?: string }) {
    const result = await this.selectPetition().where(eq(petitions.id, id)).limit(1);
    if (!result[0]) return null;

    const [petition] = await this.attachVotes(result, userId);
    return petition;
  }

  @Transactional()
  async getMany({
    limit,
    cursor,
    userId,
    authorId,
  }: Paginated & { userId?: string; authorId?: string }) {
    const result = await this.selectPetition()
      .where(
        and(
          cursor ? lt(petitions.id, cursor) : undefined,
          authorId ? eq(petitions.userId, authorId) : undefined,
        ),
      )
      .orderBy(desc(petitions.id))
      .limit(limit + 1);

    const hasMore = result.length > limit;
    const page = hasMore ? result.slice(0, limit) : result;
    const items = await this.attachVotes(page, userId);

    return { items, nextCursor: hasMore ? items.at(-1)!.id : null };
  }

  private async attachVotes<T extends { id: string }>(items: T[], userId?: string) {
    const stats = await this.votesService.getStats(
      items.map((item) => item.id),
      userId,
    );

    return items.map((item) => ({
      ...item,
      ...(stats.get(item.id) ?? { votes: 0, voted: null }),
    }));
  }

  private selectPetition() {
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
        createdAt: petitions.createdAt,
      })
      .from(petitions)
      .innerJoin(users, eq(petitions.userId, users.id))
      .$dynamic();
  }
}
