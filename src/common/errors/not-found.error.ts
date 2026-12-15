import { DomainError } from "./domain.error.js";

export class NotFoundError extends DomainError {
  readonly kind = "not_found";
}
