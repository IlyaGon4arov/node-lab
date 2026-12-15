import { Injectable } from "@nestjs/common";
import { clone } from "../../../shared/index.js";

interface Session {
  familyId: string;
  userId: string;
  refreshJti: string;
  expiresAt: Temporal.Instant;
  absoluteExpiresAt: Temporal.Instant;
}

interface SessionsRecord extends Session {
  createdAt: Temporal.Instant;
  updatedAt: Temporal.Instant;
}

@Injectable()
export class SessionsRepository {
  private storage: Array<SessionsRecord> = [];

  create(session: Session) {
    const now = Temporal.Now.instant();
    const payload: SessionsRecord = {
      ...session,
      createdAt: now,
      updatedAt: now,
    };
    this.storage.push(payload);
    return clone(payload);
  }

  find({ familyId, userId, refreshJti }: { familyId: string; userId: string; refreshJti: string }) {
    const result = this.storage.find(
      (session) =>
        session.familyId === familyId &&
        session.userId === userId &&
        session.refreshJti === refreshJti,
    );
    return result ? clone(result) : undefined;
  }

  update({
    familyId,
    refreshJti,
    expiresAt,
  }: {
    familyId: string;
    refreshJti: string;
    expiresAt: Temporal.Instant;
  }) {
    this.storage = this.storage.map((session) =>
      session.familyId === familyId ? { ...session, refreshJti, expiresAt } : session,
    );
    const updated = this.storage.find((session) => session.familyId === familyId);
    return updated ? clone(updated) : undefined;
  }

  remove({ familyId }: { familyId: string }) {
    this.storage = this.storage.filter((session) => session.familyId !== familyId);
  }

  removeExpired() {
    const now = Temporal.Now.instant();
    this.storage = this.storage.filter(
      (session) =>
        Temporal.Instant.compare(session.expiresAt, now) > 0 &&
        Temporal.Instant.compare(session.absoluteExpiresAt, now) > 0,
    );
  }
}
