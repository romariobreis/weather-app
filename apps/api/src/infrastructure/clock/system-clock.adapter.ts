import { Injectable } from '@nestjs/common';
import { Clock } from '../../domain/ports/clock.port';

@Injectable()
export class SystemClockAdapter implements Clock {
  now(): Date {
    return new Date();
  }
}
