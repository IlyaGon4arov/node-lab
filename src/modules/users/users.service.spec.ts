import { Test } from "@nestjs/testing";
import { UsersService } from "./users.service.js";
import { UsersRepository } from "./users.repository.js";
import { NotFoundError } from "../../common/index.js";

describe("UsersService", () => {
  let service: UsersService;

  const repository = {
    create: vi.fn(),
    findByEmail: vi.fn(),
    findById: vi.fn(),
  };

  const passwordHash = "very-secret-hashed-password-123";
  const user = {
    id: "a026c947-dd0d-448d-a6c6-e650ffa1d542",
    email: "me@example.com",
    firstName: "Ilya",
    lastName: "Goncharov",
    middleName: "Konstantinovich",
    passwordHash: passwordHash,
    createdAt: Temporal.Instant.from("2026-01-01T00:00:00Z"),
    updatedAt: Temporal.Instant.from("2026-02-01T00:00:00Z"),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module = await Test.createTestingModule({
      providers: [UsersService, { provide: UsersRepository, useValue: repository }],
    }).compile();

    service = module.get(UsersService);
  });

  describe("create", () => {
    test("passes input to the repository and returns the created user", async () => {
      const input = {
        email: user.email,
        passwordHash: user.passwordHash,
        firstName: user.firstName,
        lastName: user.lastName,
        middleName: user.middleName,
      };
      repository.create.mockResolvedValue(user);

      const result = await service.create(input);

      expect(repository.create).toHaveBeenCalledWith(input);
      expect(repository.create).toHaveBeenCalledTimes(1);
      expect(result).toBe(user);
    });
  });

  describe("findByEmail", () => {
    test("returns the user including passwordHash", async () => {
      const input = { email: user.email };
      repository.findByEmail.mockResolvedValue(user);

      const result = await service.findByEmail(input);

      expect(repository.findByEmail).toHaveBeenCalledWith(input);
      expect(result).toBe(user);
      expect(result.passwordHash).toBe(user.passwordHash);
    });

    test("throws NotFoundError when the user does not exist", async () => {
      repository.findByEmail.mockResolvedValue(null);

      await expect(service.findByEmail({ email: "nope@example.com" })).rejects.toThrow(
        NotFoundError,
      );
    });
  });

  describe("findById", () => {
    test("returns the user without passwordHash", async () => {
      const input = { id: user.id };
      repository.findById.mockResolvedValue(user);

      const result = await service.findById(input);

      expect(repository.findById).toHaveBeenCalledWith(input);
      expect(result.passwordHash).toBeUndefined();
      expect(result).toMatchObject({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        middleName: user.middleName,
      });
      expect(result.createdAt.equals(user.createdAt)).toBe(true);
      expect(result.updatedAt.equals(user.updatedAt)).toBe(true);
    });

    test("does not mutate the object returned by the repository", async () => {
      repository.findById.mockResolvedValue(user);

      await service.findById({ id: user.id });

      expect(user.passwordHash).toBe(passwordHash);
    });

    test("throws NotFoundError when the user does not exist", async () => {
      repository.findById.mockResolvedValue(undefined);

      await expect(service.findById({ id: "missing" })).rejects.toThrow(NotFoundError);
    });
  });
});
