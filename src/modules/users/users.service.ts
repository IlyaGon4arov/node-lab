import { Injectable } from "@nestjs/common";
import { UsersRepository } from "./users.repository.js";
import { UserType } from "./users.type.js";
import { InternalError, NotFoundError } from "../../common/index.js";

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  create(user: UserType) {
    return this.usersRepository.create(user);
  }

  findByEmail({ email }: { email: string }) {
    const user = this.usersRepository.findByEmail({ email });

    if (!user) {
      throw new NotFoundError();
    }

    return user;
  }

  findById({ id }: { id: string }) {
    const user = this.usersRepository.findById({ id });

    if (!user) {
      throw new InternalError();
    }

    return {
      ...user,
      passwordHash: undefined,
    };
  }
}
