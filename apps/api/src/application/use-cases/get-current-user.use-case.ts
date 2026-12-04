import { User } from '../../domain/entities/user.entity';
import { UserNotFoundError } from '../../domain/errors/auth.errors';
import { UserRepository } from '../../domain/ports/user.repository.port';

export class GetCurrentUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundError();
    }
    return user;
  }
}
