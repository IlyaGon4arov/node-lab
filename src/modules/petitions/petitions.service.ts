import { Injectable } from "@nestjs/common";
import { PetitionsQuery, PetitionsRepository, VotesRepository } from "./repositories/index.js";
import { NotFoundError } from "../../common/index.js";

@Injectable()
export class PetitionsService {
  constructor(
    private readonly petitionsRepository: PetitionsRepository,
    private readonly votesRepository: VotesRepository,
    private readonly petitionsQuery: PetitionsQuery,
  ) {}

  async create({
    authorUserId,
    title,
    description,
  }: {
    authorUserId: string;
    title: string;
    description: string;
  }) {
    return await this.petitionsRepository.create({ title, description, userId: authorUserId });
  }

  async getMany({ cursor, limit, userId }: { cursor?: string; limit: number; userId?: string }) {
    return await this.petitionsQuery.getMany({ cursor, limit, userId });
  }

  async getManyByUserId({
    cursor,
    limit,
    userId,
  }: {
    cursor?: string;
    limit: number;
    userId: string;
  }) {
    return await this.petitionsQuery.getMany({ cursor, limit, userId, authorId: userId });
  }

  async getById({ petitionId, userId }: { petitionId: string; userId?: string }) {
    const petition = await this.petitionsQuery.getById({ id: petitionId, userId });

    if (!petition) {
      throw new NotFoundError("Petition is not found");
    }

    return petition;
  }

  async delete({ petitionId, userId }: { petitionId: string; userId: string }) {
    const petition = await this.petitionsRepository.deleteByIdAndUserId({ id: petitionId, userId });

    if (!petition) {
      throw new NotFoundError("Petition with this id or userId is not found");
    }
  }

  async vote({ userId, petitionId }: { userId: string; petitionId: string }) {
    await this.votesRepository.create({ userId, petitionId });
  }
}
