import { InternalServerErrorException } from "@nestjs/common";

export function getFirstOrThrow<T extends any>(data: T[]): T {
  if (data === undefined) {
    throw new InternalServerErrorException();
  }
  const first = data[0];
  if (!first) {
    throw new InternalServerErrorException();
  }
  return first;
}
