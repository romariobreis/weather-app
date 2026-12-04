import type { Locale } from './constants';

export interface LandingDictionary {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    brand: string;
    login: string;
    languageLabel: string;
  };
  hero: {
    badge: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    highlights: string[];
  };
  preview: {
    locationLabel: string;
    primaryBadge: string;
    condition: string;
    feelsLike: string;
    humidity: string;
    wind: string;
    forecastTitle: string;
    days: Array<{
      day: string;
      condition: string;
      high: string;
      low: string;
    }>;
  };
  features: {
    eyebrow: string;
    heading: string;
    subheading: string;
    items: Array<{
      id: 'forecast' | 'favorites' | 'history' | 'preferences';
      title: string;
      description: string;
    }>;
  };
  cta: {
    title: string;
    description: string;
    button: string;
  };
  footer: {
    tagline: string;
  };
}

const ptBR: LandingDictionary = {
  meta: {
    title: 'Weather App — Previsão do tempo personalizada',
    description:
      'Acompanhe condições atuais, previsão de 5 dias, locais favoritos ordenados e histórico de buscas em um painel moderno.',
  },
  nav: {
    brand: 'Weather App',
    login: 'Entrar',
    languageLabel: 'Idioma',
  },
  hero: {
    badge: 'Previsão em tempo real · 5 dias em intervalos de 3h',
    title: 'O clima dos lugares que importam,',
    titleHighlight: 'sempre organizado para você.',
    subtitle:
      'Acompanhe o tempo atual e a previsão de 5 dias para qualquer local, salve e ordene até 20 locais favoritos e mantenha suas preferências sincronizadas em todas as sessões.',
    primaryCta: 'Criar conta gratuita',
    secondaryCta: 'Já tenho conta',
    highlights: [
      'Local favorito principal ao abrir',
      'Geolocalização em um clique',
      '°C / °F, PT-BR / EN e tema escuro',
    ],
  },
  preview: {
    locationLabel: 'São Paulo, SP · BR',
    primaryBadge: 'Favorito principal',
    condition: 'Parcialmente nublado',
    feelsLike: 'Sensação 25°',
    humidity: 'Umidade 62%',
    wind: 'Vento 14 km/h',
    forecastTitle: 'Previsão para os próximos 5 dias',
    days: [
      { day: 'Hoje', condition: 'Nublado', high: '26°', low: '18°' },
      { day: 'Ter', condition: 'Sol', high: '28°', low: '19°' },
      { day: 'Qua', condition: 'Chuva leve', high: '23°', low: '17°' },
      { day: 'Qui', condition: 'Parcial', high: '25°', low: '18°' },
      { day: 'Sex', condition: 'Sol', high: '27°', low: '19°' },
    ],
  },
  features: {
    eyebrow: 'Feito para o seu dia a dia',
    heading: 'Tudo o que você precisa para acompanhar o clima sem ruído',
    subheading:
      'Um painel limpo e rápido que lembra onde você mora, para onde vai viajar e como prefere visualizar cada detalhe.',
    items: [
      {
        id: 'forecast',
        title: 'Tempo atual e previsão de 5 dias',
        description:
          'Consulte temperatura, sensação térmica, umidade, vento e previsão agrupada por dia com detalhes a cada 3 horas.',
      },
      {
        id: 'favorites',
        title: 'Até 20 locais favoritos ordenados',
        description:
          'Fixe seus lugares importantes e escolha qual será o favorito principal para carregar automaticamente ao entrar.',
      },
      {
        id: 'history',
        title: 'Histórico inteligente e geolocalização',
        description:
          'Revise suas 10 buscas mais recentes sem duplicatas ou use sua localização atual sem poluir o histórico.',
      },
      {
        id: 'preferences',
        title: 'Suas preferências sempre salvas',
        description:
          'Alterne entre °C e °F, português e inglês, e tema escuro ou claro com persistência automática no seu perfil.',
      },
    ],
  },
  cta: {
    title: 'Pronto para ter seu painel meteorológico pessoal?',
    description:
      'Entre com e-mail e senha ou sua conta Google e comece a acompanhar seus locais favoritos em segundos.',
    button: 'Acessar minha conta',
  },
  footer: {
    tagline: 'Weather App · Clima atual, previsão de 5 dias e favoritos.',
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
    login: 'Login',
    languageLabel: 'Language',
  },
  hero: {
    badge: 'Live conditions · 5-day 3-hour forecast',
    title: 'Weather for the places that matter,',
    titleHighlight: 'always organized for you.',
    subtitle:
      'Check current conditions and 5-day forecasts for any location, pin and reorder up to 20 favorite locations, and keep your preferences synced across every session.',
    primaryCta: 'Create free account',
    secondaryCta: 'Sign in',
    highlights: [
      'Primary favorite loads on sign-in',
      'One-click browser geolocation',
      '°C / °F, PT-BR / EN & dark theme',
    ],
  },
  preview: {
    locationLabel: 'São Paulo, SP · BR',
    primaryBadge: 'Primary favorite',
    condition: 'Partly cloudy',
    feelsLike: 'Feels like 25°',
    humidity: 'Humidity 62%',
    wind: 'Wind 14 km/h',
    forecastTitle: '5-day forecast',
    days: [
      { day: 'Today', condition: 'Cloudy', high: '26°', low: '18°' },
      { day: 'Tue', condition: 'Sunny', high: '28°', low: '19°' },
      { day: 'Wed', condition: 'Light rain', high: '23°', low: '17°' },
      { day: 'Thu', condition: 'Partly', high: '25°', low: '18°' },
      { day: 'Fri', condition: 'Sunny', high: '27°', low: '19°' },
    ],
  },
  features: {
    eyebrow: 'Built for everyday clarity',
    heading: 'Everything you need to follow the weather without clutter',
    subheading:
      'A fast, focused dashboard that remembers your home, upcoming trips, and preferred units every time you sign in.',
    items: [
      {
        id: 'forecast',
        title: 'Current weather & 5-day forecast',
        description:
          'View temperature, feels-like, humidity, wind, and daily forecasts broken down into 3-hour intervals.',
      },
      {
        id: 'favorites',
        title: 'Up to 20 ordered favorite locations',
        description:
          'Pin the places you care about and choose your primary location so it loads automatically on sign-in.',
      },
      {
        id: 'history',
        title: 'Smart search history & geolocation',
        description:
          'Revisit your 10 most recent searches without duplicates, or check your current location without cluttering history.',
      },
      {
        id: 'preferences',
        title: 'Preferences persisted to your profile',
        description:
          'Switch between °C and °F, Portuguese and English, and dark or light mode with automatic account persistence.',
      },
    ],
  },
  cta: {
    title: 'Ready for your personal weather dashboard?',
    description:
      'Sign in with email and password or Google and start tracking your favorite locations in seconds.',
    button: 'Go to Login',
  },
  footer: {
    tagline: 'Weather App · Current weather, 5-day forecast & favorites.',
  },
};

export function getLandingDictionary(locale: Locale): LandingDictionary {
  return locale === 'en' ? en : ptBR;
}
