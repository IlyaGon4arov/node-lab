import { Module } from "@nestjs/common";
import { PetitionsService } from "./petitions.service.js";
import { PetitionsController } from "./petitions.controller.js";
import { PetitionsQuery, PetitionsRepository, VotesRepository } from "./repositories/index.js";

@Module({
  controllers: [PetitionsController],
  providers: [PetitionsService, PetitionsRepository, VotesRepository, PetitionsQuery],
})
export class PetitionsModule {}
