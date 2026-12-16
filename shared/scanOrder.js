// Versão 1.0.0
// Criado por Carlos Encarnação

// sortType da Shopee: 1 relevância, 2 mais vendidos, 3 maior preço, 4 menor preço, 5 maior comissão.
export const SORT_SALES = 2;
export const SORT_PRICE_ASC = 4;
export const SORT_COMMISSION = 5;

const VOLUME_THRESHOLD = 100;

/**
 * Escolhe a ordem em que a Shopee entrega os produtos. Varrer só algumas páginas na ordem errada
 * deixa de fora justamente o que o filtro procura.
 */
export function chooseSortType(request) {
  if (request.sort === 'price_asc') return SORT_PRICE_ASC;
  if (Number(request.minSales) >= VOLUME_THRESHOLD) return SORT_SALES;
  return SORT_COMMISSION;
}

export function orderLabel(sortType) {
  if (sortType === SORT_SALES) return 'mais vendidos';
  if (sortType === SORT_PRICE_ASC) return 'menor preço';
  return 'maior comissão';
}

/**
 * Como a lista chega ordenada, quando a página inteira já ficou abaixo do mínimo
 * as próximas só pioram e a busca daquele nome pode parar.
 */
export function pageCannotMatch(sortType, nodes, request) {
  if (!nodes.length) return false;
  if (sortType === SORT_SALES && request.minSales > 0) {
    return nodes.every((node) => (Number(node.sales) || 0) < request.minSales);
  }
  if (sortType === SORT_PRICE_ASC && request.maxPrice > 0) {
    return nodes.every((node) => {
      const price = Number(node.priceMin) || Number(node.priceMax) || 0;
      return price > request.maxPrice;
    });
  }
  return false;
}
