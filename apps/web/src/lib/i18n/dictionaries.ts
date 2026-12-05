import type { Locale } from './constants';

export type PreviewConditionKind = 'partly-cloudy' | 'clear' | 'rain' | 'cloudy';

export interface PreviewHourlyPoint {
  time: string;
  tempC: number;
  pop: number;
  condition: PreviewConditionKind;
}

export interface PreviewDailyPoint {
  day: string;
  highC: number;
  lowC: number;
  condition: PreviewConditionKind;
  conditionLabel: string;
}

export interface PreviewLocationSample {
  id: string;
  label: string;
  coordinates: string;
  isPrimary: boolean;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  condition: PreviewConditionKind;
  conditionLabel: string;
  hourly: PreviewHourlyPoint[];
  forecast: PreviewDailyPoint[];
}

export interface LandingDictionary {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    brand: string;
    login: string;
    register: string;
    openDashboard: string;
    languageLabel: string;
    skipToContent: string;
    mainNavAria: string;
  };
  hero: {
    title: string;
    titleHighlight: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    highlights: string[];
  };
  preview: {
    interactiveBadge: string;
    primaryLabel: string;
    hourlyTitle: string;
    dailyTitle: string;
    unitToggleAria: string;
    locationTabsAria: string;
    feelsLikeLabel: string;
    humidityLabel: string;
    windLabel: string;
    locations: PreviewLocationSample[];
  };
  features: {
    title: string;
    subtitle: string;
    items: Array<{
      id: 'forecast' | 'favorites' | 'history' | 'preferences';
      title: string;
      description: string;
    }>;
  };
  provenance: {
    title: string;
    items: Array<{
      id: 'data' | 'auth' | 'privacy';
      label: string;
      detail: string;
    }>;
  };
  cta: {
    title: string;
    description: string;
    primaryAction: string;
    secondaryAction: string;
  };
  footer: {
    tagline: string;
    attribution: string;
    loginLink: string;
    registerLink: string;
  };
}

const ptBR: LandingDictionary = {
  meta: {
    title: 'Weather App — Previsão do tempo personalizada',
    description:
      'Acompanhe o tempo atual, previsão de 5 dias em intervalos de 3h, locais favoritos ordenados e histórico de buscas em um painel pessoal.',
  },
  nav: {
    brand: 'Weather App',
    login: 'Entrar',
    register: 'Criar conta',
    openDashboard: 'Abrir painel',
    languageLabel: 'Idioma',
    skipToContent: 'Ir para o conteúdo principal',
    mainNavAria: 'Navegação principal',
  },
  hero: {
    title: 'O clima dos locais que importam,',
    titleHighlight: 'sempre organizado para você.',
    subtitle:
      'Acompanhe o tempo atual e a previsão de 5 dias em intervalos de 3h para qualquer local, salve e ordene até 20 locais favoritos e mantenha suas preferências sincronizadas em todas as sessões.',
    primaryCta: 'Criar perfil gratuito',
    secondaryCta: 'Entrar',
    highlights: [
      'Local favorito principal ao abrir',
      'Geolocalização em um clique',
      '°C / °F, PT-BR / EN e temas escuro e claro',
    ],
  },
  preview: {
    interactiveBadge: 'Prévia interativa · dados de exemplo',
    primaryLabel: 'Principal',
    hourlyTitle: 'Intervalos de 3h',
    dailyTitle: 'Próximos 5 dias',
    unitToggleAria: 'Alternar unidade de temperatura entre °C e °F',
    locationTabsAria: 'Selecionar local favorito de exemplo',
    feelsLikeLabel: 'Sensação',
    humidityLabel: 'Umidade',
    windLabel: 'Vento',
    locations: [
      {
        id: 'sao-paulo',
        label: 'São Paulo, SP · BR',
        coordinates: '-23.55, -46.63',
        isPrimary: true,
        tempC: 24,
        feelsLikeC: 25,
        humidity: 62,
        windKmh: 14,
        condition: 'partly-cloudy',
        conditionLabel: 'Parcialmente nublado',
        hourly: [
          { time: '09:00', tempC: 21, pop: 10, condition: 'partly-cloudy' },
          { time: '12:00', tempC: 24, pop: 15, condition: 'partly-cloudy' },
          { time: '15:00', tempC: 26, pop: 20, condition: 'clear' },
          { time: '18:00', tempC: 22, pop: 25, condition: 'cloudy' },
        ],
        forecast: [
          {
            day: 'Hoje',
            highC: 26,
            lowC: 18,
            condition: 'cloudy',
            conditionLabel: 'Nublado',
          },
          {
            day: 'Ter',
            highC: 28,
            lowC: 19,
            condition: 'clear',
            conditionLabel: 'Céu limpo',
          },
          {
            day: 'Qua',
            highC: 23,
            lowC: 17,
            condition: 'rain',
            conditionLabel: 'Chuva leve',
          },
          {
            day: 'Qui',
            highC: 25,
            lowC: 18,
            condition: 'partly-cloudy',
            conditionLabel: 'Parcialmente nublado',
          },
          {
            day: 'Sex',
            highC: 27,
            lowC: 19,
            condition: 'clear',
            conditionLabel: 'Céu limpo',
          },
        ],
      },
      {
        id: 'lisbon',
        label: 'Lisboa · PT',
        coordinates: '38.72, -9.14',
        isPrimary: false,
        tempC: 21,
        feelsLikeC: 20,
        humidity: 54,
        windKmh: 19,
        condition: 'clear',
        conditionLabel: 'Céu limpo',
        hourly: [
          { time: '09:00', tempC: 18, pop: 0, condition: 'clear' },
          { time: '12:00', tempC: 21, pop: 0, condition: 'clear' },
          { time: '15:00', tempC: 23, pop: 5, condition: 'clear' },
          { time: '18:00', tempC: 19, pop: 10, condition: 'partly-cloudy' },
        ],
        forecast: [
          {
            day: 'Hoje',
            highC: 23,
            lowC: 14,
            condition: 'clear',
            conditionLabel: 'Céu limpo',
          },
          {
            day: 'Ter',
            highC: 21,
            lowC: 13,
            condition: 'partly-cloudy',
            conditionLabel: 'Parcialmente nublado',
          },
          {
            day: 'Qua',
            highC: 19,
            lowC: 13,
            condition: 'cloudy',
            conditionLabel: 'Nublado',
          },
          {
            day: 'Qui',
            highC: 20,
            lowC: 14,
            condition: 'partly-cloudy',
            conditionLabel: 'Parcialmente nublado',
          },
          {
            day: 'Sex',
            highC: 22,
            lowC: 15,
            condition: 'clear',
            conditionLabel: 'Céu limpo',
          },
        ],
      },
      {
        id: 'tokyo',
        label: 'Tóquio · JP',
        coordinates: '35.68, 139.65',
        isPrimary: false,
        tempC: 17,
        feelsLikeC: 16,
        humidity: 78,
        windKmh: 11,
        condition: 'rain',
        conditionLabel: 'Chuva leve',
        hourly: [
          { time: '09:00', tempC: 16, pop: 60, condition: 'rain' },
          { time: '12:00', tempC: 17, pop: 75, condition: 'rain' },
          { time: '15:00', tempC: 18, pop: 45, condition: 'cloudy' },
          { time: '18:00', tempC: 15, pop: 30, condition: 'cloudy' },
        ],
        forecast: [
          {
            day: 'Hoje',
            highC: 18,
            lowC: 13,
            condition: 'rain',
            conditionLabel: 'Chuva leve',
          },
          {
            day: 'Ter',
            highC: 20,
            lowC: 14,
            condition: 'cloudy',
            conditionLabel: 'Nublado',
          },
          {
            day: 'Qua',
            highC: 22,
            lowC: 15,
            condition: 'partly-cloudy',
            conditionLabel: 'Parcialmente nublado',
          },
          {
            day: 'Qui',
            highC: 21,
            lowC: 14,
            condition: 'clear',
            conditionLabel: 'Céu limpo',
          },
          {
            day: 'Sex',
            highC: 17,
            lowC: 12,
            condition: 'rain',
            conditionLabel: 'Chuva leve',
          },
        ],
      },
    ],
  },
  features: {
    title: 'Tudo o que você precisa para acompanhar o clima sem ruído',
    subtitle:
      'Um painel pessoal direto que abre no seu local favorito principal, mantém suas buscas recentes sem duplicatas e salva suas preferências.',
    items: [
      {
        id: 'forecast',
        title: 'Tempo atual e previsão de 5 dias',
        description:
          'Consulte temperatura, sensação térmica, umidade, vento e previsão de 5 dias em intervalos de 3 horas para qualquer local.',
      },
      {
        id: 'favorites',
        title: 'Até 20 locais favoritos ordenados',
        description:
          'Fixe os locais que você acompanha e escolha qual será o favorito principal para carregar automaticamente ao entrar.',
      },
      {
        id: 'history',
        title: 'Histórico sem duplicatas e geolocalização',
        description:
          'Revise suas 10 buscas mais recentes sem repetições ou use sua localização atual pelo navegador sem poluir o histórico.',
      },
      {
        id: 'preferences',
        title: 'Preferências salvas no seu perfil',
        description:
          'Alterne entre °C e °F, português e inglês, e temas escuro ou claro com persistência automática no seu perfil.',
      },
    ],
  },
  provenance: {
    title: 'Dados confiáveis, acesso transparente',
    items: [
      {
        id: 'data',
        label: 'OpenWeatherMap 2.5 & Geocoding 1.0',
        detail:
          'Tempo atual, previsão de 5 dias em intervalos de 3h e busca de locais por coordenadas via API oficial.',
      },
      {
        id: 'auth',
        label: 'Google OAuth ou e-mail e senha',
        detail:
          'Controle explícito de sessão de 15 minutos ou 24 horas, com recuperação de senha de uso único.',
      },
      {
        id: 'privacy',
        label: 'Zero anúncios, persistência pessoal',
        detail:
          'Seus locais favoritos, histórico recente e preferências salvos no seu perfil, sem portais poluídos.',
      },
    ],
  },
  cta: {
    title: 'Pronto para ter seu painel meteorológico pessoal?',
    description:
      'Crie seu perfil com e-mail e senha ou entre com o Google para acompanhar seus locais favoritos em segundos.',
    primaryAction: 'Criar perfil gratuito',
    secondaryAction: 'Já tenho acesso — Entrar',
  },
  footer: {
    tagline: 'Weather App · Tempo atual, previsão de 5 dias e locais favoritos.',
    attribution: 'Dados meteorológicos via OpenWeatherMap',
    loginLink: 'Entrar',
    registerLink: 'Criar perfil',
  },
};

const en: LandingDictionary = {
  meta: {
    title: 'Weather App — Personalized weather tracking',
    description:
      'Track current weather, 5-day 3-hour forecasts, ordered favorite locations, and recent searches in one clean dashboard.',
  },
  nav: {
    brand: 'Weather App',
    login: 'Sign in',
    register: 'Create profile',
    openDashboard: 'Open dashboard',
    languageLabel: 'Language',
    skipToContent: 'Skip to main content',
    mainNavAria: 'Main navigation',
  },
  hero: {
    title: 'Weather for the locations that matter,',
    titleHighlight: 'always organized for you.',
    subtitle:
      'Check current weather and 5-day 3-hour forecasts for any location, pin and reorder up to 20 favorite locations, and keep your preferences synced across every session.',
    primaryCta: 'Get started free',
    secondaryCta: 'Sign in',
    highlights: [
      'Primary favorite loads on sign-in',
      'One-click browser geolocation',
      '°C / °F, PT-BR / EN, and dark & light themes',
    ],
  },
  preview: {
    interactiveBadge: 'Interactive preview · sample data',
    primaryLabel: 'Primary',
    hourlyTitle: '3-hour intervals',
    dailyTitle: 'Next 5 days',
    unitToggleAria: 'Toggle temperature unit between °C and °F',
    locationTabsAria: 'Select sample favorite location',
    feelsLikeLabel: 'Feels like',
    humidityLabel: 'Humidity',
    windLabel: 'Wind',
    locations: [
      {
        id: 'sao-paulo',
        label: 'São Paulo, SP · BR',
        coordinates: '-23.55, -46.63',
        isPrimary: true,
        tempC: 24,
        feelsLikeC: 25,
        humidity: 62,
        windKmh: 14,
        condition: 'partly-cloudy',
        conditionLabel: 'Partly cloudy',
        hourly: [
          { time: '09:00', tempC: 21, pop: 10, condition: 'partly-cloudy' },
          { time: '12:00', tempC: 24, pop: 15, condition: 'partly-cloudy' },
          { time: '15:00', tempC: 26, pop: 20, condition: 'clear' },
          { time: '18:00', tempC: 22, pop: 25, condition: 'cloudy' },
        ],
        forecast: [
          {
            day: 'Today',
            highC: 26,
            lowC: 18,
            condition: 'cloudy',
            conditionLabel: 'Cloudy',
          },
          {
            day: 'Tue',
            highC: 28,
            lowC: 19,
            condition: 'clear',
            conditionLabel: 'Clear sky',
          },
          {
            day: 'Wed',
            highC: 23,
            lowC: 17,
            condition: 'rain',
            conditionLabel: 'Light rain',
          },
          {
            day: 'Thu',
            highC: 25,
            lowC: 18,
            condition: 'partly-cloudy',
            conditionLabel: 'Partly cloudy',
          },
          {
            day: 'Fri',
            highC: 27,
            lowC: 19,
            condition: 'clear',
            conditionLabel: 'Clear sky',
          },
        ],
      },
      {
        id: 'lisbon',
        label: 'Lisbon · PT',
        coordinates: '38.72, -9.14',
        isPrimary: false,
        tempC: 21,
        feelsLikeC: 20,
        humidity: 54,
        windKmh: 19,
        condition: 'clear',
        conditionLabel: 'Clear sky',
        hourly: [
          { time: '09:00', tempC: 18, pop: 0, condition: 'clear' },
          { time: '12:00', tempC: 21, pop: 0, condition: 'clear' },
          { time: '15:00', tempC: 23, pop: 5, condition: 'clear' },
          { time: '18:00', tempC: 19, pop: 10, condition: 'partly-cloudy' },
        ],
        forecast: [
          {
            day: 'Today',
            highC: 23,
            lowC: 14,
            condition: 'clear',
            conditionLabel: 'Clear sky',
          },
          {
            day: 'Tue',
            highC: 21,
            lowC: 13,
            condition: 'partly-cloudy',
            conditionLabel: 'Partly cloudy',
          },
          {
            day: 'Wed',
            highC: 19,
            lowC: 13,
            condition: 'cloudy',
            conditionLabel: 'Cloudy',
          },
          {
            day: 'Thu',
            highC: 20,
            lowC: 14,
            condition: 'partly-cloudy',
            conditionLabel: 'Partly cloudy',
          },
          {
            day: 'Fri',
            highC: 22,
            lowC: 15,
            condition: 'clear',
            conditionLabel: 'Clear sky',
          },
        ],
      },
      {
        id: 'tokyo',
        label: 'Tokyo · JP',
        coordinates: '35.68, 139.65',
        isPrimary: false,
        tempC: 17,
        feelsLikeC: 16,
        humidity: 78,
        windKmh: 11,
        condition: 'rain',
        conditionLabel: 'Light rain',
        hourly: [
          { time: '09:00', tempC: 16, pop: 60, condition: 'rain' },
          { time: '12:00', tempC: 17, pop: 75, condition: 'rain' },
          { time: '15:00', tempC: 18, pop: 45, condition: 'cloudy' },
          { time: '18:00', tempC: 15, pop: 30, condition: 'cloudy' },
        ],
        forecast: [
          {
            day: 'Today',
            highC: 18,
            lowC: 13,
            condition: 'rain',
            conditionLabel: 'Light rain',
          },
          {
            day: 'Tue',
            highC: 20,
            lowC: 14,
            condition: 'cloudy',
            conditionLabel: 'Cloudy',
          },
          {
            day: 'Wed',
            highC: 22,
            lowC: 15,
            condition: 'partly-cloudy',
            conditionLabel: 'Partly cloudy',
          },
          {
            day: 'Thu',
            highC: 21,
            lowC: 14,
            condition: 'clear',
            conditionLabel: 'Clear sky',
          },
          {
            day: 'Fri',
            highC: 17,
            lowC: 12,
            condition: 'rain',
            conditionLabel: 'Light rain',
          },
        ],
      },
    ],
  },
  features: {
    title: 'Everything you need to follow the weather without clutter',
    subtitle:
      'A focused personal dashboard that opens on your primary favorite location, keeps recent searches deduplicated, and remembers your preferences.',
    items: [
      {
        id: 'forecast',
        title: 'Current weather & 5-day forecast',
        description:
          'View temperature, feels-like, humidity, wind, and a 5-day forecast broken down into 3-hour intervals for any location.',
      },
      {
        id: 'favorites',
        title: 'Up to 20 ordered favorite locations',
        description:
          'Pin the locations you follow and choose your primary favorite so it loads automatically on sign-in.',
      },
      {
        id: 'history',
        title: 'Deduplicated search history & geolocation',
        description:
          'Revisit your 10 most recent searches without duplicates, or check your current location via browser geolocation without adding to history.',
      },
      {
        id: 'preferences',
        title: 'Preferences persisted to your profile',
        description:
          'Switch between °C and °F, Portuguese and English, and dark or light themes with automatic profile persistence.',
      },
    ],
  },
  provenance: {
    title: 'Reliable weather data, transparent access',
    items: [
      {
        id: 'data',
        label: 'OpenWeatherMap 2.5 & Geocoding 1.0',
        detail:
          'Current weather, 5-day 3-hour forecasts, and coordinate-based location lookup powered by official APIs.',
      },
      {
        id: 'auth',
        label: 'Google OAuth or email & password',
        detail:
          'Explicit 15-minute or 24-hour session control with single-use password recovery.',
      },
      {
        id: 'privacy',
        label: 'Zero ads, personal persistence',
        detail:
          'Your favorite locations, recent searches, and display preferences stay saved to your profile without ad-portal clutter.',
      },
    ],
  },
  cta: {
    title: 'Ready for your personal weather dashboard?',
    description:
      'Create your profile with email and password or sign in with Google to track your favorite locations in seconds.',
    primaryAction: 'Get started free',
    secondaryAction: 'Already registered? Sign in',
  },
  footer: {
    tagline: 'Weather App · Current weather, 5-day forecast & favorite locations.',
    attribution: 'Weather data powered by OpenWeatherMap',
    loginLink: 'Sign in',
    registerLink: 'Create profile',
  },
};

export function getLandingDictionary(locale: Locale): LandingDictionary {
  return locale === 'en' ? en : ptBR;
}
