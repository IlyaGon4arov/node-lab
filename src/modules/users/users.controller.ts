import { Controller, Get } from "@nestjs/common";
import { UsersService } from "./users.service.js";
import { User, Auth } from "../auth/decorators/index.js";
import type { UserPayload } from "../auth/auth.type.js";
import type { GetMeResponseBody } from "./dto/index.js";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Auth()
  @Get("/me")
  async getMe(@User() payload: UserPayload): Promise<GetMeResponseBody> {
    const user = await this.usersService.findById({ id: payload.userId });
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      middleName: user.middleName ?? null,
    };
  }
}
