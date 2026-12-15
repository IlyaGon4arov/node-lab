import { Injectable } from "@nestjs/common";
import { UsersRepository } from "./users.repository.js";
import { NotFoundError } from "../../common/index.js";
import { users } from "../../database/schema.js";
import { Transactional } from "@nestjs-cls/transactional";

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  @Transactional()
  async create(user: Omit<typeof users.$inferInsert, "id" | "createdAt" | "updatedAt">) {
    return await this.usersRepository.create(user);
  }

  @Transactional()
  async findByEmail({ email }: { email: string }) {
    const user = await this.usersRepository.findByEmail({ email });

    if (!user) {
      throw new NotFoundError();
    }

    return user;
  }

  @Transactional()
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
