import { Injectable } from "@nestjs/common";
import { PetitionRecord, PetitionsRepository, VotesRepository } from "./repositories/index.js";
import { ForbiddenError, NotFoundError } from "../../common/index.js";
import { UsersService } from "../users/index.js";

interface PetitionExtended {
  id: string;
  title: string;
  description: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    middleName: string | null;
  };
  votes: number;
  voted: boolean | null;
  createdAt: Temporal.Instant;
}

@Injectable()
export class PetitionsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly petitionsRepository: PetitionsRepository,
    private readonly votesRepository: VotesRepository,
  ) {}

  create({
    authorUserId,
    title,
    description,
  }: {
    authorUserId: string;
    title: string;
    description: string;
  }) {
    return this.petitionsRepository.create({ title, description, userId: authorUserId });
  }

  getMany({ cursor, limit, userId }: { cursor?: string; limit: number; userId?: string }) {
    return this.getPaginated({
      source: this.petitionsRepository.getMany({ cursor, limit }),
      userId,
    });
  }

  getManyByUserId({ cursor, limit, userId }: { cursor?: string; limit: number; userId: string }) {
    return this.getPaginated({
      source: this.petitionsRepository.getManyByUserId({ cursor, limit, userId }),
      userId: userId,
    });
  }

  getById({ petitionId, userId }: { petitionId: string; userId?: string }) {
    const petition = this.petitionsRepository.getById({ id: petitionId });

    if (!petition) {
      throw new NotFoundError("Petition is not found");
    }

    return this.getExtendedPetition({ petition, userId });
  }

  delete({ petitionId, userId }: { petitionId: string; userId: string }) {
    const petition = this.petitionsRepository.getById({ id: petitionId });

    if (!petition) {
      throw new NotFoundError("Petition is not found");
    }

    if (petition.userId !== userId) {
      throw new ForbiddenError("Current user is not author of this petition");
    }

    this.petitionsRepository.delete({ id: petitionId });
    this.votesRepository.deleteByPetitionId({ petitionId: petitionId });
  }

  vote({ userId, petitionId }: { userId: string; petitionId: string }) {
    this.votesRepository.create({ userId, petitionId });
  }

  private getExtendedPetition({
    petition,
    userId,
  }: {
    petition: PetitionRecord;
    userId?: string;
  }): PetitionExtended {
    const votesCount = this.votesRepository.countByPetitionId({ petitionId: petition.id });

    let userVote = null;
    if (userId) {
      userVote = this.votesRepository.find({ petitionId: petition.id, userId }) ? true : false;
    }

    const author = this.usersService.findById({ id: petition.userId });

    return {
      id: petition.id,
      title: petition.title,
      description: petition.description,
      author: {
        id: author.id,
        firstName: author.firstName,
        lastName: author.lastName,
        middleName: author.middleName ?? null,
      },
      votes: votesCount,
      voted: userVote,
      createdAt: petition.createdAt,
    };
  }

  private getPaginated({
    source,
    userId,
  }: {
    source: { items: PetitionRecord[]; nextCursor: string | null };
    userId?: string;
  }) {
    const petitions: PetitionExtended[] = source.items.map((petition) =>
      this.getExtendedPetition({ petition, userId }),
    );

    return {
      petitions,
      meta: {
        cursor: source.nextCursor,
      },
    };
  }
}
