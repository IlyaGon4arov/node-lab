import { DomainError } from "./domain.error.js";

export class UnauthenticatedError extends DomainError {
  readonly kind = "unauthenticated";
}
