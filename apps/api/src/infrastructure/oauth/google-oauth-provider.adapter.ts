import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GoogleOAuthProvider,
  GoogleProfile,
} from '../../domain/ports/google-oauth-provider.port';

interface GoogleTokenResponse {
  access_token?: string;
}

interface GoogleUserInfoResponse {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
}

@Injectable()
export class GoogleOAuthProviderAdapter implements GoogleOAuthProvider {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly callbackUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.clientId = this.configService.get<string>('GOOGLE_CLIENT_ID') ?? '';
    this.clientSecret =
      this.configService.get<string>('GOOGLE_CLIENT_SECRET') ?? '';
    this.callbackUrl =
      this.configService.get<string>('GOOGLE_CALLBACK_URL') ??
      'http://localhost:3000/api/auth/google/callback';
  }

  buildAuthorizationUrl(state: string): string {
    if (!this.clientId) {
      throw new Error('GOOGLE_CLIENT_ID is not configured');
    }

    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'online',
      prompt: 'select_account',
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async exchangeCodeForProfile(code: string): Promise<GoogleProfile> {
    if (!this.clientId || !this.clientSecret) {
      throw new Error('Google OAuth credentials are not configured');
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.callbackUrl,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error(
        `Google token exchange failed with status ${tokenResponse.status}`,
      );
    }

    const tokenPayload = (await tokenResponse.json()) as GoogleTokenResponse;
    if (!tokenPayload.access_token) {
      throw new Error('Google token response did not include an access_token');
    }

    const userInfoResponse = await fetch(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        headers: {
          Authorization: `Bearer ${tokenPayload.access_token}`,
        },
      },
    );

    if (!userInfoResponse.ok) {
      throw new Error(
        `Google userinfo request failed with status ${userInfoResponse.status}`,
      );
    }

    const userInfo = (await userInfoResponse.json()) as GoogleUserInfoResponse;
    if (!userInfo.sub || !userInfo.email) {
      throw new Error('Google userinfo response is missing required fields');
    }

    return {
      googleId: userInfo.sub,
      email: userInfo.email,
      emailVerified: Boolean(userInfo.email_verified),
      name: userInfo.name ?? userInfo.email.split('@')[0],
    };
  }
}
