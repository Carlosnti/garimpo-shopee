// Versão 1.0.0
// Criado por Carlos Encarnação

import { useEffect, useState } from 'react';

const THEME_KEY = 'garimpo.theme';
const FAVORITES_KEY = 'garimpo.favorites';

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
