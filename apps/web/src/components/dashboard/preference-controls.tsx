'use client';

import { Globe, Moon, Sun, Thermometer } from 'lucide-react';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import type {
  TemperatureUnit,
  UserLanguage,
  UserTheme,
} from '@/lib/preferences';
import { cn } from '@/lib/utils';

export type PreferenceSavingState = Partial<
  Record<'temperatureUnit' | 'language' | 'theme', boolean>
>;

interface PreferenceControlsProps {
  temperatureUnit: TemperatureUnit;
  language: UserLanguage;
  theme: UserTheme;
  isSaving?: boolean;
  savingKeys?: PreferenceSavingState;
  dict: AuthDictionary['dashboard'];
  onChangeTemperatureUnit: (unit: TemperatureUnit) => void;
  onChangeLanguage: (language: UserLanguage) => void;
  onChangeTheme: (theme: UserTheme) => void;
}

const BUTTON_BASE_CLASS =
  'inline-flex min-h-10 min-w-10 items-center justify-center rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 sm:h-8 sm:min-h-0 sm:min-w-0';

const BUTTON_ACTIVE_CLASS =
  'bg-primary text-primary-foreground font-semibold shadow-sm';

const BUTTON_INACTIVE_CLASS =
  'text-muted-foreground hover:bg-background/60 hover:text-foreground';

export function PreferenceControls({
  temperatureUnit,
  language,
  theme,
  isSaving,
  savingKeys,
  dict,
  onChangeTemperatureUnit,
  onChangeLanguage,
  onChangeTheme,
}: PreferenceControlsProps) {
  const isUnitSaving = savingKeys
    ? Boolean(savingKeys.temperatureUnit)
    : Boolean(isSaving);
  const isLanguageSaving = savingKeys
    ? Boolean(savingKeys.language)
    : Boolean(isSaving);
  const isThemeSaving = savingKeys
    ? Boolean(savingKeys.theme)
    : Boolean(isSaving);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-secondary/60 p-1"
        role="group"
        aria-label={dict.temperatureUnitAria}
        aria-busy={isUnitSaving || undefined}
      >
        <Thermometer
          className="ml-1 mr-0.5 h-3.5 w-3.5 text-muted-foreground"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => onChangeTemperatureUnit('CELSIUS')}
          aria-pressed={temperatureUnit === 'CELSIUS'}
          disabled={isUnitSaving}
          className={cn(
            BUTTON_BASE_CLASS,
            temperatureUnit === 'CELSIUS'
              ? BUTTON_ACTIVE_CLASS
              : BUTTON_INACTIVE_CLASS,
          )}
        >
          °C
        </button>
        <button
          type="button"
          onClick={() => onChangeTemperatureUnit('FAHRENHEIT')}
          aria-pressed={temperatureUnit === 'FAHRENHEIT'}
          disabled={isUnitSaving}
          className={cn(
            BUTTON_BASE_CLASS,
            temperatureUnit === 'FAHRENHEIT'
              ? BUTTON_ACTIVE_CLASS
              : BUTTON_INACTIVE_CLASS,
          )}
        >
          °F
        </button>
      </div>

      <div
        className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-secondary/60 p-1"
        role="group"
        aria-label={dict.languageAria}
        aria-busy={isLanguageSaving || undefined}
      >
        <Globe
          className="ml-1 mr-0.5 h-3.5 w-3.5 text-muted-foreground"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => onChangeLanguage('PT_BR')}
          aria-pressed={language === 'PT_BR'}
          disabled={isLanguageSaving}
          className={cn(
            BUTTON_BASE_CLASS,
            language === 'PT_BR' ? BUTTON_ACTIVE_CLASS : BUTTON_INACTIVE_CLASS,
          )}
        >
          PT
        </button>
        <button
          type="button"
          onClick={() => onChangeLanguage('EN')}
          aria-pressed={language === 'EN'}
          disabled={isLanguageSaving}
          className={cn(
            BUTTON_BASE_CLASS,
            language === 'EN' ? BUTTON_ACTIVE_CLASS : BUTTON_INACTIVE_CLASS,
          )}
        >
          EN
        </button>
      </div>

      <div
        className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-secondary/60 p-1"
        role="group"
        aria-label={dict.themeAria}
        aria-busy={isThemeSaving || undefined}
      >
        <button
          type="button"
          onClick={() => onChangeTheme('DARK')}
          aria-pressed={theme === 'DARK'}
          aria-label={dict.themeDark}
          title={dict.themeDark}
          disabled={isThemeSaving}
          className={cn(
            BUTTON_BASE_CLASS,
            'gap-1',
            theme === 'DARK' ? BUTTON_ACTIVE_CLASS : BUTTON_INACTIVE_CLASS,
          )}
        >
          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">{dict.themeDark}</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeTheme('LIGHT')}
          aria-pressed={theme === 'LIGHT'}
          aria-label={dict.themeLight}
          title={dict.themeLight}
          disabled={isThemeSaving}
          className={cn(
            BUTTON_BASE_CLASS,
            'gap-1',
            theme === 'LIGHT' ? BUTTON_ACTIVE_CLASS : BUTTON_INACTIVE_CLASS,
          )}
        >
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">{dict.themeLight}</span>
        </button>
      </div>
    </div>
  );
}
