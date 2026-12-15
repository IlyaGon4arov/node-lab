import { Injectable } from "@nestjs/common";
import { randomUUIDv7 } from "crypto";
import type { UserType, UserRecord } from "./users.type.js";
import { clone } from "../../shared/index.js";
import { ConflictError } from "../../common/index.js";

@Injectable()
export class UsersRepository {
  private readonly storage: Array<UserRecord> = [];

  create(user: UserType) {
    if (this.findByEmail({ email: user.email })) {
      throw new ConflictError("User with this email is already registered");
    }

    const now = Temporal.Now.instant();
    const payload = {
      id: randomUUIDv7(),
      ...user,
      createdAt: now,
      updatedAt: now,
    };
    this.storage.push(payload);
    return clone(payload);
  }

  findByEmail({ email }: { email: string }) {
    const result = this.storage.find((user) => user.email === email);
    return result ? clone(result) : undefined;
  }

  findById({ id }: { id: string }) {
    const result = this.storage.find((user) => user.id === id);
    return result ? clone(result) : undefined;
  }
}
