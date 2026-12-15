import { Injectable } from "@nestjs/common";
import { ConflictError } from "../../../common/index.js";
import { clone } from "../../../shared/index.js";

interface Vote {
  userId: string;
  petitionId: string;
}

interface VoteRecord extends Vote {
  createdAt: Temporal.Instant;
}

@Injectable()
export class VotesRepository {
  private storage: Array<VoteRecord> = [];

  create(vote: Vote) {
    if (this.find(vote)) {
      throw new ConflictError("Vote with this userId and petitionId already exists");
    }

    const payload: VoteRecord = {
      ...vote,
      createdAt: Temporal.Now.instant(),
    };
    this.storage.push(payload);
    return clone(payload);
  }

  countByPetitionId({ petitionId }: { petitionId: string }) {
    return this.storage.reduce((acc, vote) => (vote.petitionId === petitionId ? acc + 1 : acc), 0);
  }

  find({ userId, petitionId }: { userId: string; petitionId: string }) {
    const result = this.storage.find(
      (vote) => vote.userId === userId && vote.petitionId === petitionId,
    );

    return result ? clone(result) : undefined;
  }

  deleteByPetitionId({ petitionId }: { petitionId: string }) {
    this.storage = this.storage.filter((vote) => vote.petitionId !== petitionId);
  }
}
