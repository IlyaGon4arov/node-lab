import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { createTestApp } from "../helpers/create-test-app.js";
import { createTestDb } from "../helpers/db.js";
import { getMeResponseBodySchema } from "../../src/modules/users/dto/index.js";

describe("Users (e2e)", () => {
  const path = "/users/me";
  let app: INestApplication;
  let db: ReturnType<typeof createTestDb>;

  const credentials = {
    email: "me@example.com",
    password: "Password123!",
    firstName: "Ilya",
    lastName: "Goncharov",
  };

  async function getAccessToken(body: Record<string, unknown> = credentials) {
    await request(app.getHttpServer()).post("/auth/register").send(body).expect(201);

    const res = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: body.email, password: body.password })
      .expect(201);

    return res.body.access.token as string;
  }

  beforeAll(async () => {
    app = await createTestApp();
    db = createTestDb();
  });

  beforeEach(async () => {
    await db.truncate("users");
  });

  afterAll(async () => {
    await app.close();
    await db.close();
  });

  describe("GET /users/me", () => {
    test("returns 401 without a token", async () => {
      await request(app.getHttpServer()).get(path).expect(401);
    });

    test("returns 401 with an invalid token", async () => {
      await request(app.getHttpServer())
        .get(path)
        .set("Authorization", "Bearer fake-token")
        .expect(401);
    });

    test("returns the current user", async () => {
      const token = await getAccessToken();

      const res = await request(app.getHttpServer())
        .get(path)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.body).toMatchObject({
        email: credentials.email,
        firstName: credentials.firstName,
        lastName: credentials.lastName,
      });
      expect(() => getMeResponseBodySchema.parse(res.body)).not.toThrow();
    });

    test("does not expose passwordHash", async () => {
      const token = await getAccessToken();

      const res = await request(app.getHttpServer())
        .get(path)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.body).not.toHaveProperty("passwordHash");
      expect(res.body).not.toHaveProperty("password");
    });

    test("returns middleName as null when it was not provided", async () => {
      const token = await getAccessToken();

      const res = await request(app.getHttpServer())
        .get(path)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.body.middleName).toBeNull();
    });

    test("returns middleName when it was provided", async () => {
      const token = await getAccessToken({ ...credentials, middleName: "Konstantinovich" });

      const res = await request(app.getHttpServer())
        .get(path)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.body.middleName).toBe("Konstantinovich");
    });
  });
});
