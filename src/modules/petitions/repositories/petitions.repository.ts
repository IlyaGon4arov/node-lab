import { InjectTransaction, Transactional } from "@nestjs-cls/transactional";
import { Injectable } from "@nestjs/common";
import { getFirstOrThrow, type Database } from "../../../shared/index.js";
import { petitions } from "../../../database/schema.js";
import { and, eq } from "drizzle-orm";

@Injectable()
export class PetitionsRepository {
  constructor(@InjectTransaction() private readonly database: Database) {}

  @Transactional()
  async create(petition: Omit<typeof petitions.$inferInsert, "id" | "createdAt" | "updatedAt">) {
    const result = await this.database.insert(petitions).values(petition).returning();
    return getFirstOrThrow(result);
  }

  @Transactional()
  async deleteByIdAndUserId({ id, userId }: { id: string; userId: string }) {
    const result = await this.database
      .delete(petitions)
      .where(and(eq(petitions.id, id), eq(petitions.userId, userId)))
      .returning();
    return result[0] ? result[0] : null;
  }
}
