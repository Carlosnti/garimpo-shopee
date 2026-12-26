// Versão 1.0.0
// Criado por Carlos Encarnação

import { variantsFor } from './keywords.js';

// Atalhos de busca por assunto. São termos de busca comuns na Shopee, não códigos de categoria
// da API, que ainda não foram confirmados para o Brasil.
export const CATEGORIES = [
  {
    id: 'home_kitchen',
    label: 'Casa e cozinha',
    terms: [
      'utensilios de cozinha',
      'organizador de cozinha',
      'pote hermetico',
      'organizador casa',
      'limpeza casa',
    ],
  },
  {
    id: 'kitchen',
    label: 'Só cozinha',
    terms: ['utensilios de cozinha', 'organizador de cozinha', 'pote hermetico', 'panela', 'air fryer'],
  },
  {
    id: 'home',
    label: 'Só casa',
    terms: ['organizador casa', 'limpeza casa', 'decoracao casa', 'banheiro organizador', 'cama mesa banho'],
  },
  { id: 'all', label: 'Todas as categorias', terms: [] },
];

export const DEFAULT_CATEGORY = 'home_kitchen';

/**
 * Nomes que a varredura vai buscar. Palavra-chave digitada tem prioridade sobre a categoria.
 * Sem nenhuma das duas devolve [''], que a Shopee entende como busca geral.
 */
export function termsFor(request) {
  if (String(request.keyword || '').trim()) {
    return variantsFor(request.keyword, {
      enabled: request.variants !== false,
      extra: request.extra,
    });
  }
  const category = CATEGORIES.find((item) => item.id === request.category);
  if (category?.terms.length) return [...category.terms];
  return [''];
}
