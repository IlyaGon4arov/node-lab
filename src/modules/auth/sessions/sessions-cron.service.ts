import { Injectable, Logger } from "@nestjs/common";
import { Interval } from "@nestjs/schedule";
import ms from "ms";
import { SessionsRepository } from "./sessions.repository.js";

@Injectable()
export class SessionsCronService {
  private readonly logger = new Logger(SessionsCronService.name);

  constructor(private readonly sessionsRepository: SessionsRepository) {}

  @Interval(ms("1d"))
  removeExpired() {
    this.sessionsRepository.removeExpired();
  }
}
