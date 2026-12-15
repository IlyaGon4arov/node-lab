export type DomainErrorKind =
  | "not_found"
  | "unauthenticated"
  | "forbidden"
  | "conflict"
  | "internal";

export abstract class DomainError extends Error {
  abstract readonly kind: DomainErrorKind;

  constructor(message?: string) {
    super(message);
    this.name = new.target.name;
  }
}
