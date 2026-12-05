import {
  Language,
  TemperatureUnit,
  Theme,
  User,
} from '../entities/user.entity';

export const USER_REPOSITORY_PORT = Symbol('USER_REPOSITORY_PORT');

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string | null;
  googleId?: string | null;
}

export interface UpdateUserPreferencesInput {
  temperatureUnit?: TemperatureUnit;
  language?: Language;
  theme?: Theme;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByGoogleId(googleId: string): Promise<User | null>;
  create(input: CreateUserInput): Promise<User>;
  updatePreferences(
    userId: string,
    input: UpdateUserPreferencesInput,
  ): Promise<User>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
  linkGoogleId(userId: string, googleId: string): Promise<User>;
}
