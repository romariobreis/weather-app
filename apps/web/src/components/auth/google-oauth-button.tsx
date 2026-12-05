'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface GoogleOAuthButtonProps {
  label: string;
  redirectingLabel: string;
  rememberMe?: boolean;
  disabled?: boolean;
  isRedirecting: boolean;
  onRedirectStart: () => void;
}

export function GoogleOAuthButton({
  label,
  redirectingLabel,
  rememberMe = false,
  disabled = false,
  isRedirecting,
  onRedirectStart,
}: GoogleOAuthButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="min-h-11 w-full sm:min-h-10"
      disabled={disabled || isRedirecting}
      aria-busy={isRedirecting}
      onClick={() => {
        onRedirectStart();
        window.location.assign(
          `/api/auth/google?rememberMe=${rememberMe ? 'true' : 'false'}`,
        );
      }}
    >
      {isRedirecting ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.29a12 12 0 0 0 0 10.78l4-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1c.94-2.84 3.59-4.95 6.71-4.95Z"
          />
        </svg>
      )}
      <span>{isRedirecting ? redirectingLabel : label}</span>
    </Button>
  );
}
