'use client';

import { Globe, Moon, Sun, Thermometer } from 'lucide-react';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import type {
  TemperatureUnit,
  UserLanguage,
  UserTheme,
} from '@/lib/preferences';
import { cn } from '@/lib/utils';

interface PreferenceControlsProps {
  temperatureUnit: TemperatureUnit;
  language: UserLanguage;
  theme: UserTheme;
  isSaving: boolean;
  dict: AuthDictionary['dashboard'];
  onChangeTemperatureUnit: (unit: TemperatureUnit) => void;
  onChangeLanguage: (language: UserLanguage) => void;
  onChangeTheme: (theme: UserTheme) => void;
}

export function PreferenceControls({
  temperatureUnit,
  language,
  theme,
  isSaving,
  dict,
  onChangeTemperatureUnit,
  onChangeLanguage,
  onChangeTheme,
}: PreferenceControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-secondary/60 p-1"
        role="group"
        aria-label={dict.temperatureUnitAria}
      >
        <Thermometer
          className="ml-1 mr-0.5 h-3.5 w-3.5 text-muted-foreground"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => onChangeTemperatureUnit('CELSIUS')}
          aria-pressed={temperatureUnit === 'CELSIUS'}
          disabled={isSaving}
          className={cn(
            'rounded-md px-2 py-1 text-xs font-medium transition-colors',
            temperatureUnit === 'CELSIUS'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          °C
        </button>
        <button
          type="button"
          onClick={() => onChangeTemperatureUnit('FAHRENHEIT')}
          aria-pressed={temperatureUnit === 'FAHRENHEIT'}
          disabled={isSaving}
          className={cn(
            'rounded-md px-2 py-1 text-xs font-medium transition-colors',
            temperatureUnit === 'FAHRENHEIT'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          °F
        </button>
      </div>

      <div
        className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-secondary/60 p-1"
        role="group"
        aria-label={dict.languageAria}
      >
        <Globe
          className="ml-1 mr-0.5 h-3.5 w-3.5 text-muted-foreground"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => onChangeLanguage('PT_BR')}
          aria-pressed={language === 'PT_BR'}
          disabled={isSaving}
          className={cn(
            'rounded-md px-2 py-1 text-xs font-medium transition-colors',
            language === 'PT_BR'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          PT
        </button>
        <button
          type="button"
          onClick={() => onChangeLanguage('EN')}
          aria-pressed={language === 'EN'}
          disabled={isSaving}
          className={cn(
            'rounded-md px-2 py-1 text-xs font-medium transition-colors',
            language === 'EN'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          EN
        </button>
      </div>

      <div
        className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-secondary/60 p-1"
        role="group"
        aria-label={dict.themeAria}
      >
        <button
          type="button"
          onClick={() => onChangeTheme('DARK')}
          aria-pressed={theme === 'DARK'}
          aria-label={dict.themeDark}
          title={dict.themeDark}
          disabled={isSaving}
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors',
            theme === 'DARK'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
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
          disabled={isSaving}
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors',
            theme === 'LIGHT'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">{dict.themeLight}</span>
        </button>
      </div>
    </div>
  );
}
