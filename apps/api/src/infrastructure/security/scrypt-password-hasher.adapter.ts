import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { PasswordHasher } from '../../domain/ports/password-hasher.port';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const SALT_BYTES = 16;

@Injectable()
export class ScryptPasswordHasherAdapter implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES).toString('hex');
    const derived = (await scryptAsync(plain, salt, KEY_LENGTH)) as Buffer;
    return `${salt}:${derived.toString('hex')}`;
  }

  async verify(plain: string, hash: string): Promise<boolean> {
    const parts = hash.split(':');
    if (parts.length !== 2) {
      return false;
    }
    const [salt, keyHex] = parts;
    const expectedKey = Buffer.from(keyHex, 'hex');
    if (expectedKey.length !== KEY_LENGTH) {
      return false;
    }
    const derived = (await scryptAsync(plain, salt, KEY_LENGTH)) as Buffer;
    return timingSafeEqual(derived, expectedKey);
  }
}
