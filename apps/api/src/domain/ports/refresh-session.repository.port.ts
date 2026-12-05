import { RefreshSession } from '../entities/refresh-session.entity';

export const REFRESH_SESSION_REPOSITORY_PORT = Symbol(
  'REFRESH_SESSION_REPOSITORY_PORT',
);

export interface CreateRefreshSessionInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface RefreshSessionRepository {
  create(input: CreateRefreshSessionInput): Promise<RefreshSession>;
  findByTokenHash(tokenHash: string): Promise<RefreshSession | null>;
  revokeByTokenHash(tokenHash: string, revokedAt: Date): Promise<void>;
  revokeAllForUser(userId: string, revokedAt: Date): Promise<void>;
}
