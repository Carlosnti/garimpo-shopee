// Versão 1.0.3
// Criado por Carlos Encarnação

import { DEFAULT_CATEGORY } from '../shared/categories.js';

const EXTRA_FILTERS = {
  category: DEFAULT_CATEGORY,
  minRating: '',
  includeUnrated: false,
  minCommissionValue: '',
  maxCommissionValue: '',
};

export const MODES = {
  commission: {
    id: 'commission',
    label: 'Comissão',
    title: 'Garimpo de comissão',
    description: 'Para escolher produto de vídeo. Um piso baixo de vendas puxa item mais recente; um piso alto puxa o que já gira.',
    tip: 'Abra o produto na Shopee e compare estoque com a quantidade de afiliados. Muito afiliado para pouca venda indica item saturado.',
    showCommission: true,
    salesHint: 'Piso baixo (1, 5, 10) busca produto recente. Piso alto (100+) varre os mais vendidos primeiro. Marca grande costuma pagar comissão baixa.',
    presets: [
      {
        id: 'video',
        label: 'Estratégia de vídeo',
        minCommission: 9,
        maxPrice: 130,
        minSales: 1,
        sort: 'value_desc',
      },
      {
        id: 'volume',
        label: 'Estratégia de movimento',
        minCommission: 3,
        maxPrice: 150,
        minSales: 1000,
        sort: 'value_desc',
      },
      {
        id: 'reais10',
        label: 'Comissão R$ 10 ou mais',
        minCommission: 0,
        minCommissionValue: 10,
        maxPrice: 130,
        minSales: 1,
        sort: 'value_desc',
      },
      {
        id: 'reais6',
        label: 'Comissão R$ 6 a 9,99',
        minCommission: 0,
        minCommissionValue: 6,
        maxCommissionValue: 9.99,
        maxPrice: 130,
        minSales: 1,
        sort: 'value_desc',
      },
    ],
    defaultFilters: {
      keyword: '',
      variants: true,
      extra: '',
      minCommission: 9,
      maxPrice: 130,
      minSales: 1,
      sort: 'value_desc',
      ...EXTRA_FILTERS,
    },
    sorts: [
      { id: 'value_desc', label: 'Maior comissão em R$' },
      { id: 'percent_desc', label: 'Maior comissão em %' },
    ],
  },
  clicks: {
    id: 'clicks',
    label: 'Cliques',
    title: 'Garimpo de cliques',
    description: 'Para mensagem de WhatsApp. O alvo é preço baixo, mesmo com comissão pequena, para trazer movimento.',
    tip: 'Preço muito baixo com pouca ou nenhuma venda costuma ser anúncio derrubado para começar a girar.',
    showCommission: false,
    salesHint: 'Deixe 0 para incluir anúncio barato que ainda não vendeu.',
    presets: [
      {
        id: 'achadinho',
        label: 'Achadinho barato',
        minCommission: 0,
        maxPrice: 50,
        minSales: 0,
        sort: 'price_asc',
      },
    ],
    defaultFilters: {
      keyword: '',
      variants: true,
      extra: '',
      minCommission: 0,
      maxPrice: 50,
      minSales: 0,
      sort: 'price_asc',
      ...EXTRA_FILTERS,
    },
    sorts: [
      { id: 'price_asc', label: 'Menor preço' },
    ],
  },
};

export const PAGE_SIZE = 12;
export const MAX_OFFER_ITEMS = 10;
