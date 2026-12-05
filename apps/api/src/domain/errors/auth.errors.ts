export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidEmailError extends DomainError {
  constructor() {
    super('Invalid email address');
  }
}

export class WeakPasswordError extends DomainError {
  constructor() {
    super(
      'Password must be at least 8 characters and include an uppercase letter, a number, and a special character',
    );
  }
}

export class EmailAlreadyInUseError extends DomainError {
  constructor() {
    super('An account with this email already exists');
  }
}

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super('Invalid email or password');
  }
}

export class InvalidRefreshSessionError extends DomainError {
  constructor() {
    super('Refresh session is invalid or expired');
  }
}

export class UserNotFoundError extends DomainError {
  constructor() {
    super('User not found');
  }
}

export class InvalidPasswordResetTokenError extends DomainError {
  constructor() {
    super('Password reset token is invalid or expired');
  }
}

export class GoogleOAuthError extends DomainError {
  constructor(message = 'Google OAuth authentication failed') {
    super(message);
  }
}
