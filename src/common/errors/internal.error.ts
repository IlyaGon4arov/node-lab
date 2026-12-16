import { DomainError } from "./domain.error.js";

export class InternalError extends DomainError {
  readonly kind = "internal";
}
