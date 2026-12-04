import { WeakPasswordError } from '../errors/auth.errors';

export const STRONG_PASSWORD_RULES = {
  minLength: 8,
  uppercase: /[A-Z]/,
  number: /[0-9]/,
  specialChar: /[^A-Za-z0-9]/,
} as const;

export class StrongPassword {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static isValid(raw: string): boolean {
    return (
      raw.length >= STRONG_PASSWORD_RULES.minLength &&
      STRONG_PASSWORD_RULES.uppercase.test(raw) &&
      STRONG_PASSWORD_RULES.number.test(raw) &&
      STRONG_PASSWORD_RULES.specialChar.test(raw)
    );
  }

  static create(raw: string): StrongPassword {
    if (!StrongPassword.isValid(raw)) {
      throw new WeakPasswordError();
    }
    return new StrongPassword(raw);
  }
}
