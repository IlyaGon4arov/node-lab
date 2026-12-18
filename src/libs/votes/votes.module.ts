import { Module, type DynamicModule, type Type } from "@nestjs/common";
import { VOTES_READER, type VotesReader } from "./votes-reader.js";
import { VotesService } from "./votes.service.js";

export interface VotesModuleOptions {
  reader: Type<VotesReader>;
}

@Module({})
export class VotesModule {
  static forRoot(options: VotesModuleOptions): DynamicModule {
    return {
      module: VotesModule,
      providers: [{ provide: VOTES_READER, useClass: options.reader }, VotesService],
      exports: [VotesService],
    };
  }
}
