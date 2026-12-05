export const CLOCK_PORT = Symbol('CLOCK_PORT');

export interface Clock {
  now(): Date;
}
