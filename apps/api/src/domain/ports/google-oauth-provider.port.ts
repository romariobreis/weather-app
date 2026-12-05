export const GOOGLE_OAUTH_PROVIDER_PORT = Symbol('GOOGLE_OAUTH_PROVIDER_PORT');

export interface GoogleProfile {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

export interface GoogleOAuthProvider {
  buildAuthorizationUrl(state: string): string;
  exchangeCodeForProfile(code: string): Promise<GoogleProfile>;
}
