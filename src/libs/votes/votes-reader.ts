export interface VotesReader {
  countByPetitionIds(petitionIds: string[]): Promise<Map<string, number>>;
  findVotedPetitionIds(userId: string, petitionIds: string[]): Promise<Set<string>>;
}

export const VOTES_READER = Symbol("VOTES_READER");
