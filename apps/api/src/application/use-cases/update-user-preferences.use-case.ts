import { User } from '../../domain/entities/user.entity';
import { UserNotFoundError } from '../../domain/errors/auth.errors';
import {
  UpdateUserPreferencesInput,
  UserRepository,
} from '../../domain/ports/user.repository.port';

export class UpdateUserPreferencesUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(
    userId: string,
    input: UpdateUserPreferencesInput,
  ): Promise<User> {
    const existing = await this.userRepository.findById(userId);
    if (!existing) {
      throw new UserNotFoundError();
    }

    if (
      input.temperatureUnit === undefined &&
      input.language === undefined &&
      input.theme === undefined
    ) {
      return existing;
    }

    return this.userRepository.updatePreferences(userId, input);
  }
}
