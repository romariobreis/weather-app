import { OAUTH_STATE_TTL_MS } from '../../domain/policies/session-policy';
import { GoogleOAuthProvider } from '../../domain/ports/google-oauth-provider.port';
import { TokenService } from '../../domain/ports/token-service.port';

export interface StartGoogleOAuthInput {
  rememberMe: boolean;
}

export interface StartGoogleOAuthResult {
  state: string;
  rememberMe: boolean;
  stateTtlMs: number;
  authorizationUrl: string;
}

export class StartGoogleOAuthUseCase {
  constructor(
    private readonly googleOAuthProvider: GoogleOAuthProvider,
    private readonly tokenService: TokenService,
  ) {}

  execute(input: StartGoogleOAuthInput): StartGoogleOAuthResult {
    const state = this.tokenService.generateOpaqueToken();
    const authorizationUrl =
      this.googleOAuthProvider.buildAuthorizationUrl(state);

    return {
      state,
      rememberMe: input.rememberMe,
      stateTtlMs: OAUTH_STATE_TTL_MS,
      authorizationUrl,
    };
  }
}
