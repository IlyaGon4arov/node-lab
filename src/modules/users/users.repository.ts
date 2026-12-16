import { Injectable } from "@nestjs/common";
import { type Database, getFirstOrThrow, PgErrorCode } from "../../shared/index.js";
import { ConflictError } from "../../common/index.js";
import { InjectTransaction, Transactional } from "@nestjs-cls/transactional";
import { users } from "../../database/schema.js";
import { DrizzleQueryError, eq } from "drizzle-orm";

@Injectable()
export class UsersRepository {
  constructor(@InjectTransaction() private readonly database: Database) {}

  @Transactional()
  async create(user: Omit<typeof users.$inferInsert, "id" | "createdAt" | "updatedAt">) {
    try {
      const result = await this.database.insert(users).values(user).returning();
      return getFirstOrThrow(result);
    } catch (error: unknown) {
      if (
        error instanceof DrizzleQueryError &&
        (error.cause as { code?: string })?.code === PgErrorCode.UniqueConstraint
      ) {
        throw new ConflictError("User with this email is already exists");
      }
      throw error;
    }
  }

  @Transactional()
  async findByEmail({ email }: { email: string }) {
    const result = await this.database.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0] ? result[0] : null;
  }

  @Transactional()
  async findById({ id }: { id: string }) {
    const result = await this.database.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] ? result[0] : null;
  }
}
