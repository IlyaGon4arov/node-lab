import { Injectable } from "@nestjs/common";
import { UsersRepository } from "./users.repository.js";
import { NotFoundError } from "../../common/index.js";
import { users } from "../../database/schema.js";

/* v8 ignore start */
@Injectable()
/* v8 ignore stop */
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(user: Omit<typeof users.$inferInsert, "id" | "createdAt" | "updatedAt">) {
    return await this.usersRepository.create(user);
  }

  async findByEmail({ email }: { email: string }) {
    const user = await this.usersRepository.findByEmail({ email });

    if (!user) {
      throw new NotFoundError();
    }

    return user;
  }

  async findById({ id }: { id: string }) {
    const user = await this.usersRepository.findById({ id });

    if (!user) {
      throw new NotFoundError();
    }

    return {
      ...user,
      passwordHash: undefined,
    };
  }
}
