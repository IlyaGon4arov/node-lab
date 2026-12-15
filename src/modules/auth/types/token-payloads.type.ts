export interface JwtAccessPayload {
  userId: string;
  familyId: string;
}

export interface JwtRefreshPayload {
  jti: string;
  userId: string;
  familyId: string;
}
