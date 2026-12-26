// Versão 1.0.1
// Criado por Carlos Encarnação

export function parseDecimal(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (value == null) return 0;
  let raw = String(value).trim();
  if (!raw) return 0;
  if (raw.includes(',') && raw.includes('.')) {
    raw = raw.replace(/\./g, '').replace(',', '.');
  } else if (raw.includes(',')) {
    raw = raw.replace(',', '.');
  }
  const number = Number(raw);
  return Number.isFinite(number) ? number : 0;
}

export function commissionPercent(rate) {
  const value = parseDecimal(rate);
  if (value <= 0) return 0;
  if (value <= 1) return value * 100;
  return value;
}

export function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR').format(value || 0);
}

export function formatPercent(value) {
  const formatted = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 1,
  }).format(value || 0);
  return `${formatted}%`;
}

export function formatRating(value) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value || 0);
}

export function normalizeProduct(node) {
  const priceMin = parseDecimal(node?.priceMin);
  const priceMax = parseDecimal(node?.priceMax);
  const price = priceMin || priceMax;
  const percent = commissionPercent(node?.commissionRate);
  const commissionValue = parseDecimal(node?.commission) || (price * percent) / 100;
  const itemId = node?.itemId != null && node.itemId !== ''
    ? String(node.itemId)
    : String(node?.offerLink || node?.productLink || '');

  return {
    itemId,
    name: node?.productName || 'Produto sem nome',
    productLink: node?.productLink || '',
    offerLink: node?.offerLink || '',
    imageUrl: node?.imageUrl || '',
    price,
    priceMax: priceMax || price,
    discountRate: Number(node?.priceDiscountRate) || 0,
    sales: Number(node?.sales) || 0,
    rating: parseDecimal(node?.ratingStar),
    commissionPercent: percent,
    sellerCommissionPercent: commissionPercent(node?.sellerCommissionRate),
    shopeeCommissionPercent: commissionPercent(node?.shopeeCommissionRate),
    commissionValue,
    shopName: node?.shopName || '',
  };
}

export function matchesFilters(product, filters) {
  if (!product?.itemId) return false;
  if (filters.maxPrice > 0 && product.price > filters.maxPrice) return false;
  if (filters.minSales > 0 && product.sales < filters.minSales) return false;
  if (filters.minCommission > 0 && product.commissionPercent + 0.001 < filters.minCommission) {
    return false;
  }
  if (filters.minCommissionValue > 0 && product.commissionValue + 0.001 < filters.minCommissionValue) {
    return false;
  }
  if (filters.maxCommissionValue > 0 && product.commissionValue > filters.maxCommissionValue + 0.001) {
    return false;
  }
  if (filters.minRating > 0) {
    // Produto sem nenhuma avaliação chega com nota 0. Só entra se a pessoa pedir.
    if (product.rating <= 0) return Boolean(filters.includeUnrated);
    if (product.rating + 0.001 < filters.minRating) return false;
  }
  return true;
}

export function sortProducts(products, sort) {
  const list = [...products];
  if (sort === 'price_asc') {
    list.sort((a, b) => a.price - b.price || b.sales - a.sales);
    return list;
  }
  if (sort === 'percent_desc') {
    list.sort((a, b) => b.commissionPercent - a.commissionPercent || b.commissionValue - a.commissionValue);
    return list;
  }
  list.sort((a, b) => b.commissionValue - a.commissionValue || b.commissionPercent - a.commissionPercent);
  return list;
}
