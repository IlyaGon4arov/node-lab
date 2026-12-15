import { Injectable } from "@nestjs/common";
import { randomUUIDv7 } from "crypto";
import { clone } from "../../../shared/index.js";

export interface Petition {
  title: string;
  description: string;
  userId: string;
}

export interface PetitionRecord extends Petition {
  id: string;
  createdAt: Temporal.Instant;
  updatedAt: Temporal.Instant;
}

export interface Paginated {
  cursor?: string;
  limit: number;
}

@Injectable()
export class PetitionsRepository {
  private storage: Array<PetitionRecord> = [];

  create(petition: Petition) {
    const now = Temporal.Now.instant();
    const payload: PetitionRecord = {
      id: randomUUIDv7(),
      ...petition,
      createdAt: now,
      updatedAt: now,
    };
    this.storage.push(payload);
    return clone(payload);
  }

  getById({ id }: { id: string }) {
    const result = this.storage.find((petition) => petition.id === id);
    return result ? clone(result) : undefined;
  }

  getMany({ cursor, limit }: Paginated) {
    return this.paginate(this.storage, { cursor, limit });
  }

  getManyByUserId({ userId, cursor, limit }: { userId: string } & Paginated) {
    return this.paginate(
      this.storage.filter((petitions) => petitions.userId === userId),
      { cursor, limit },
    );
  }

  delete({ id }: { id: string }) {
    this.storage = this.storage.filter((petition) => petition.id !== id);
  }

  private paginate(
    source: PetitionRecord[],
    { cursor, limit }: Paginated,
  ): {
    items: PetitionRecord[];
    nextCursor: string | null;
  } {
    const sorted = source
      .filter((petition) => cursor === undefined || petition.id < cursor)
      .sort((a, b) => {
        if (a.id < b.id) {
          return 1;
        }
        if (a.id > b.id) {
          return -1;
        }
        return 0;
      });

    const paginatedPlusOne = sorted.slice(0, limit + 1);
    const hasMore = paginatedPlusOne.length > limit;
    const items = paginatedPlusOne.slice(0, limit).map((item) => clone(item));

    return {
      items,
      nextCursor: hasMore ? items.at(-1)!.id : null,
    };
  }
}
