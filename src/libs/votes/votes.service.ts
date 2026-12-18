import { Inject, Injectable } from "@nestjs/common";
import { VOTES_READER, type VotesReader } from "./votes-reader.js";

export interface PetitionVotes {
  votes: number;
  voted: boolean | null;
}

@Injectable()
export class VotesService {
  constructor(@Inject(VOTES_READER) private readonly reader: VotesReader) {}

  async getStats(petitionIds: string[], userId?: string): Promise<Map<string, PetitionVotes>> {
    const counts = await this.reader.countByPetitionIds(petitionIds);
    const voted = userId ? await this.reader.findVotedPetitionIds(userId, petitionIds) : null;

    return new Map(
      petitionIds.map((id) => [
        id,
        {
          votes: counts.get(id) ?? 0,
          voted: voted ? voted.has(id) : null,
        },
      ]),
    );
  }
}
