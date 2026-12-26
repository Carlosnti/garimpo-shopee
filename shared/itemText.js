// Versão 1.0.0
// Criado por Carlos Encarnação

import { formatBRL, formatNumber, formatPercent, formatRating } from './product.js';

/**
 * Texto do item inteiro para guardar ou mandar para si mesmo. Traz a comissão, por isso
 * não serve para colar em grupo de clientes.
 */
export function buildItemText(product, { affiliateLink = '', affiliates = null } = {}) {
  const lines = [
    product.name,
    `Preço: ${formatBRL(product.price)}`,
    `Comissão estimada: ${formatBRL(product.commissionValue)} (${formatPercent(product.commissionPercent)})`,
    `Vendas: ${formatNumber(product.sales)}`,
  ];
  if (affiliates !== null && affiliates !== undefined) lines.push(`Afiliados: ${formatNumber(affiliates)}`);
  if (product.rating > 0) lines.push(`Nota: ${formatRating(product.rating)}`);
  if (product.shopName) lines.push(`Loja: ${product.shopName}`);
  if (affiliateLink) lines.push(`Link de afiliada: ${affiliateLink}`);
  if (product.productLink) lines.push(`Link do produto: ${product.productLink}`);
  return lines.join('\n');
}
