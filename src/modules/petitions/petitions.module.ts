import { Module } from "@nestjs/common";
import { PetitionsService } from "./petitions.service.js";
import { PetitionsController } from "./petitions.controller.js";
import { PetitionsRepository, VotesRepository } from "./repositories/index.js";
import { UsersModule } from "../users/index.js";

@Module({
  imports: [UsersModule],
  controllers: [PetitionsController],
  providers: [PetitionsService, PetitionsRepository, VotesRepository],
})
export class PetitionsModule {}
