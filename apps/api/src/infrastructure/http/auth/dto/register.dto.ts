import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { STRONG_PASSWORD_RULES } from '../../../../domain/value-objects/strong-password.vo';

export class RegisterDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @IsEmail()
  @MaxLength(255)
  email!: string;

  @IsString()
  @MinLength(STRONG_PASSWORD_RULES.minLength, {
    message: 'Password must be at least 8 characters long',
  })
  @Matches(STRONG_PASSWORD_RULES.uppercase, {
    message: 'Password must contain at least one uppercase letter',
  })
  @Matches(STRONG_PASSWORD_RULES.number, {
    message: 'Password must contain at least one number',
  })
  @Matches(STRONG_PASSWORD_RULES.specialChar, {
    message: 'Password must contain at least one special character',
  })
  password!: string;
}
