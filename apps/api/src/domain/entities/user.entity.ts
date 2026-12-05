export const TEMPERATURE_UNITS = ['CELSIUS', 'FAHRENHEIT'] as const;
export type TemperatureUnit = (typeof TEMPERATURE_UNITS)[number];

export const LANGUAGES = ['PT_BR', 'EN'] as const;
export type Language = (typeof LANGUAGES)[number];

export const THEMES = ['DARK', 'LIGHT'] as const;
export type Theme = (typeof THEMES)[number];

export interface UserProps {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
  googleId: string | null;
  temperatureUnit: TemperatureUnit;
  language: Language;
  theme: Theme;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly passwordHash: string | null;
  readonly googleId: string | null;
  readonly temperatureUnit: TemperatureUnit;
  readonly language: Language;
  readonly theme: Theme;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: UserProps) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.googleId = props.googleId;
    this.temperatureUnit = props.temperatureUnit;
    this.language = props.language;
    this.theme = props.theme;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
