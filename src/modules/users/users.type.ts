export interface UserType {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  middleName?: string;
}

export interface UserRecord extends UserType {
  id: string;
  createdAt: Temporal.Instant;
  updatedAt: Temporal.Instant;
}
