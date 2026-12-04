import { Clock } from '../../domain/ports/clock.port';
import { RefreshSessionRepository } from '../../domain/ports/refresh-session.repository.port';
import { TokenService } from '../../domain/ports/token-service.port';

export class LogoutUserUseCase {
  constructor(
    private readonly refreshSessionRepository: RefreshSessionRepository,
    private readonly tokenService: TokenService,
    private readonly clock: Clock,
  ) {}

  async execute(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }

    const tokenHash = this.tokenService.hashOpaqueToken(rawRefreshToken);
    await this.refreshSessionRepository.revokeByTokenHash(
      tokenHash,
      this.clock.now(),
    );
  }
}
