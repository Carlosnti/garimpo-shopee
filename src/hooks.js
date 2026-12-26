// Versão 1.0.1
// Criado por Carlos Encarnação

import { useCallback, useEffect, useRef, useState } from 'react';
import { waitForServer } from './lib/serverWake.js';

const THEME_KEY = 'garimpo.theme';
const FAVORITES_KEY = 'garimpo.favorites';
const AFFILIATES_KEY = 'garimpo.affiliates';
const HIDE_SATURATED_KEY = 'garimpo.hideSaturated';
const RECHECK_AFTER_MS = 4 * 60 * 1000;

function initialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  return { theme, toggleTheme };
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (product) => {
    setFavorites((current) => {
      const exists = current.some((item) => item.itemId === product.itemId);
      if (exists) return current.filter((item) => item.itemId !== product.itemId);
      return [product, ...current];
    });
  };

  const clearFavorites = () => setFavorites([]);
  return { favorites, toggleFavorite, clearFavorites };
}

export function useToast() {
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  return { toast, setToast };
}

export function useAffiliateCounts() {
  const [counts, setCounts] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(AFFILIATES_KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(AFFILIATES_KEY, JSON.stringify(counts));
  }, [counts]);

  const setCount = useCallback((itemId, value) => {
    setCounts((current) => {
      const next = { ...current };
      if (value === null) delete next[itemId];
      else next[itemId] = value;
      return next;
    });
  }, []);

  const clearCounts = useCallback(() => setCounts({}), []);
  return { counts, setCount, clearCounts };
}

export function useHideSaturated() {
  const [hide, setHide] = useState(() => localStorage.getItem(HIDE_SATURATED_KEY) === '1');

  useEffect(() => {
    localStorage.setItem(HIDE_SATURATED_KEY, hide ? '1' : '0');
  }, [hide]);

  return { hideSaturated: hide, setHideSaturated: setHide };
}

/**
 * Confere se o servidor está acordado ao abrir e ao voltar para a aba depois de um tempo.
 * `ensureAwake` também serve para esperar antes de uma busca.
 */
export function useServerWake() {
  const [waking, setWaking] = useState(false);
  const lastCheck = useRef(0);

  const ensureAwake = useCallback((signal) => {
    lastCheck.current = Date.now();
    return waitForServer({ onSlow: setWaking, signal });
  }, []);

  useEffect(() => {
    ensureAwake();
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastCheck.current > RECHECK_AFTER_MS) {
        ensureAwake();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [ensureAwake]);

  return { waking, ensureAwake };
}
