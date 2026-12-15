import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ForbiddenException,
  HttpException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { DomainError } from "../index.js";
import { BaseExceptionFilter } from "@nestjs/core";
import { Response } from "express";

@Catch()
export class GlobalFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(GlobalFilter.name);

  override catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof DomainError) {
      const res = host.switchToHttp().getResponse<Response>();
      res.locals.errorName = exception.name;
      res.locals.errorMessage = exception.message;
      return super.catch(this.handleHttp(exception), host);
    }
    return super.catch(exception, host);
  }

  private handleHttp(exception: DomainError): HttpException {
    switch (exception.kind) {
      case "not_found":
        return new NotFoundException(exception.message);
      case "unauthenticated":
        return new UnauthorizedException(exception.message);
      case "forbidden":
        return new ForbiddenException(exception.message);
      case "conflict":
        return new ConflictException(exception.message);
      case "internal":
        this.logger.error(exception.message, exception.stack);
        return new InternalServerErrorException();
      default: {
        const unknownKind: never = exception.kind;
        this.logger.error(`Unknown domain error kind: ${String(unknownKind)}`);
        return new InternalServerErrorException();
      }
    }
  }
}
