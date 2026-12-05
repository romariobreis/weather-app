import type { Locale } from './constants';

export interface HistoryDictionary {
  title: string;
  empty: string;
  loadingHistory: string;
  clearAll: string;
  clearing: string;
  confirmClear: string;
  cancel: string;
  removeAriaLabel: string;
  loadError: string;
  updateError: string;
}

const ptBR: HistoryDictionary = {
  title: 'Buscas recentes',
  empty:
    'Suas últimas 10 buscas aparecerão aqui. Consultas por geolocalização não entram no histórico.',
  loadingHistory: 'Carregando histórico...',
  clearAll: 'Limpar histórico',
  clearing: 'Limpando...',
  confirmClear: 'Confirmar limpeza?',
  cancel: 'Cancelar',
  removeAriaLabel: 'Remover do histórico',
  loadError: 'Não foi possível carregar o histórico de buscas.',
  updateError: 'Não foi possível atualizar o histórico de buscas.',
};

const en: HistoryDictionary = {
  title: 'Recent searches',
  empty:
    'Your 10 most recent searches will appear here. Geolocation lookups do not affect history.',
  loadingHistory: 'Loading history...',
  clearAll: 'Clear history',
  clearing: 'Clearing...',
  confirmClear: 'Confirm clear?',
  cancel: 'Cancel',
  removeAriaLabel: 'Remove from history',
  loadError: 'Could not load search history.',
  updateError: 'Could not update search history.',
};

export function getHistoryDictionary(locale: Locale): HistoryDictionary {
  return locale === 'en' ? en : ptBR;
}
