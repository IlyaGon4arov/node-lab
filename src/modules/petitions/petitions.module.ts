import { Module } from "@nestjs/common";
import { PetitionsService } from "./petitions.service.js";
import { PetitionsController } from "./petitions.controller.js";
import { PetitionsQuery, PetitionsRepository, VotesRepository } from "./repositories/index.js";
import { VotesModule } from "../../libs/votes/index.js";

@Module({
  imports: [VotesModule.forRoot({ reader: VotesRepository })],
  controllers: [PetitionsController],
  providers: [PetitionsService, PetitionsRepository, VotesRepository, PetitionsQuery],
})
export class PetitionsModule {}
