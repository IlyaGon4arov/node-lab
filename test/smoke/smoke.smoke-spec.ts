import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../../src/app.module.js";

it("Smoke Test", async () => {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = module.createNestApplication();

  try {
    await app.init();
    await request(app.getHttpServer()).get("/health").expect(200);
  } finally {
    await app.close();
  }
});
