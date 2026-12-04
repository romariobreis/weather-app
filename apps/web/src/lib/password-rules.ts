export interface PasswordCheckResult {
  minLength: boolean;
  uppercase: boolean;
  number: boolean;
  specialChar: boolean;
  isValid: boolean;
  passedCount: number;
}

export function evaluatePasswordStrength(
  password: string,
): PasswordCheckResult {
  const minLength = password.length >= 8;
  const uppercase = /[A-Z]/.test(password);
  const number = /[0-9]/.test(password);
  const specialChar = /[^A-Za-z0-9]/.test(password);

  const checks = [minLength, uppercase, number, specialChar];
  const passedCount = checks.filter(Boolean).length;

  return {
    minLength,
    uppercase,
    number,
    specialChar,
    isValid: passedCount === 4,
    passedCount,
  };
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
