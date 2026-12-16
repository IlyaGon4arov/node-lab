import { randomUUID } from "node:crypto";
import { Test } from "@nestjs/testing";
import type { INestApplication } from "@nestjs/common";
import { DrizzleQueryError } from "drizzle-orm";
import { AppModule } from "../../src/app.module.js";
import { UsersRepository } from "../../src/modules/users/users.repository.js";
import { ConflictError } from "../../src/common/index.js";
import { createTestDb } from "../helpers/db.js";

describe("UsersRepository (integration)", () => {
  let app: INestApplication;
  let repository: UsersRepository;
  const db = createTestDb();

  const createUser = (overrides: { email?: string } = {}) => ({
    email: "me@example.com",
    passwordHash: "hashed",
    firstName: "Ilya",
    lastName: "Goncharov",
    middleName: "Konstantinovich",
    ...overrides,
  });

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    await app.init();
    repository = app.get(UsersRepository);
  });

  beforeEach(async () => {
    await db.truncate("users");
  });

  afterAll(async () => {
    await app.close();
    await db.close();
  });

  describe("create", () => {
    test("inserts a user and generates id and timestamps", async () => {
      const user = await repository.create(createUser());

      expect(user.id).toEqual(expect.any(String));
      expect(user.email).toBe("me@example.com");
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
    });

    test("throws ConflictError on duplicate email", async () => {
      await repository.create(createUser());

      await expect(repository.create(createUser())).rejects.toThrow(ConflictError);
    });

    test("rethrows other database errors", async () => {
      const invalidUser = { ...createUser(), email: null as unknown as string };

      await expect(repository.create(invalidUser)).rejects.toThrow(DrizzleQueryError);
    });
  });

  describe("findByEmail", () => {
    test("returns the matching user", async () => {
      await repository.create(createUser({ email: "other@example.com" }));
      const target = await repository.create(createUser({ email: "me@example.com" }));

      const found = await repository.findByEmail({ email: "me@example.com" });

      expect(found?.id).toBe(target.id);
    });

    test("returns null when the email does not exist", async () => {
      const found = await repository.findByEmail({ email: "nope@example.com" });

      expect(found).toBeNull();
    });
  });

  describe("findById", () => {
    test("returns the user by id", async () => {
      const created = await repository.create(createUser());

      const found = await repository.findById({ id: created.id });

      expect(found?.email).toBe(created.email);
    });

    test("returns null when the id does not exist", async () => {
      const found = await repository.findById({ id: randomUUID() });

      expect(found).toBeNull();
    });
  });
});
