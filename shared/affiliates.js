// Versão 1.0.0
// Criado por Carlos Encarnação

// A Open API da Shopee não informa quantos afiliados divulgam cada item. O número é digitado
// pela pessoa depois de conferir na página do produto, e fica só neste navegador.

export function parseAffiliateCount(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return null;
  const count = Number(digits);
  return Number.isSafeInteger(count) ? count : null;
}

export function affiliateCountOf(counts, product) {
  const count = counts?.[product?.itemId];
  return Number.isInteger(count) && count >= 0 ? count : null;
}

/** Item saturado: tem mais afiliados divulgando do que vendas. Sem número digitado, nunca é. */
export function isSaturated(product, counts) {
  const count = affiliateCountOf(counts, product);
  return count !== null && count > (product.sales || 0);
}
