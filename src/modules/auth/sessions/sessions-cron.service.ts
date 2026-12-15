import { Injectable } from "@nestjs/common";
import { Interval } from "@nestjs/schedule";
import ms from "ms";
import { SessionsRepository } from "./sessions.repository.js";

@Injectable()
export class SessionsCronService {
  constructor(private readonly sessionsRepository: SessionsRepository) {}

  @Interval(ms("1d"))
  async removeExpired() {
    await this.sessionsRepository.removeExpired();
  }
}
