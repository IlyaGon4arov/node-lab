import { Body, Controller, Delete, Get, Param, Post, Query } from "@nestjs/common";
import { PetitionsService } from "./petitions.service.js";
import { Auth, User, type UserPayload } from "../auth/index.js";
import {
  type CreatePetitionRequestBody,
  type CreatePetitionResponseBody,
  type CreateVoteRequestParam,
  type DeletePetitionRequestParam,
  type GetMyPetitionsRequestQuery,
  type GetMyPetitionsResponseBody,
  type GetPetitionByIdRequestParam,
  type GetPetitionByIdResponseBody,
  type GetPetitionsRequestQuery,
  type GetPetitionsResponseBody,
  createPetitionRequestBodySchema,
  createVoteRequestParamSchema,
  deletePetitionRequestParamSchema,
  getMyPetitionsRequestQuery,
  getPetitionByIdRequestParamSchema,
  getPetitionsRequestQuery,
} from "./dto/index.js";

@Controller("petitions")
export class PetitionsController {
  constructor(private readonly petitionsService: PetitionsService) {}

  @Auth()
  @Post()
  async create(
    @Body({ schema: createPetitionRequestBodySchema }) body: CreatePetitionRequestBody,
    @User() user: UserPayload,
  ): Promise<CreatePetitionResponseBody> {
    const petition = await this.petitionsService.create({
      title: body.title,
      description: body.description,
      authorUserId: user.userId,
    });
    return { id: petition.id };
  }

  @Get()
  async getAll(
    @Query({ schema: getPetitionsRequestQuery }) query: GetPetitionsRequestQuery,
    @User() user: UserPayload | undefined,
  ): Promise<GetPetitionsResponseBody> {
    const { items, nextCursor } = await this.petitionsService.getMany({
      userId: user?.userId,
      cursor: query.cursor,
      limit: query.limit,
    });
    return {
      data: items.map((petition) => ({
        ...petition,
        createdAt: petition.createdAt.toString(),
      })),
      meta: {
        cursor: nextCursor,
      },
    };
  }

  @Auth()
  @Get("/my")
  async getMy(
    @Query({ schema: getMyPetitionsRequestQuery }) query: GetMyPetitionsRequestQuery,
    @User() user: UserPayload,
  ): Promise<GetMyPetitionsResponseBody> {
    const { items, nextCursor } = await this.petitionsService.getManyByUserId({
      userId: user.userId,
      cursor: query.cursor,
      limit: query.limit,
    });
    return {
      data: items.map((petition) => ({
        ...petition,
        createdAt: petition.createdAt.toString(),
      })),
      meta: {
        cursor: nextCursor,
      },
    };
  }

  @Get("/:petitionId")
  async getById(
    @Param({ schema: getPetitionByIdRequestParamSchema }) param: GetPetitionByIdRequestParam,
    @User() user: UserPayload | undefined,
  ): Promise<GetPetitionByIdResponseBody> {
    const petition = await this.petitionsService.getById({
      petitionId: param.petitionId,
      userId: user?.userId,
    });
    return {
      ...petition,
      createdAt: petition.createdAt.toString(),
    };
  }

  @Auth()
  @Delete("/:petitionId")
  async delete(
    @Param({ schema: deletePetitionRequestParamSchema }) param: DeletePetitionRequestParam,
    @User() user: UserPayload,
  ): Promise<void> {
    await this.petitionsService.delete({ userId: user.userId, petitionId: param.petitionId });
  }

  @Auth()
  @Post("/:petitionId/votes")
  async vote(
    @Param({ schema: createVoteRequestParamSchema }) param: CreateVoteRequestParam,
    @User() user: UserPayload,
  ): Promise<void> {
    await this.petitionsService.vote({ userId: user.userId, petitionId: param.petitionId });
  }
}
