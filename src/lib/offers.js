// Versão 1.0.0
// Criado por Carlos Encarnação

import { formatBRL, formatNumber } from '../../shared/product.js';

export function buildOfferText(products, extras) {
  const intro = (extras.intro || 'Miga, corre para aproveitar').trim();
  const notes = [];
  if (extras.coupon?.trim()) notes.push(`Cupom: ${extras.coupon.trim()}`);
  if (extras.pix?.trim()) notes.push(`No PIX: ${extras.pix.trim()}`);

  const blocks = products.map((product) => {
    const lines = [`${product.name}`, formatBRL(product.price)];
    if (product.sales >= 50) lines.push(`${formatNumber(product.sales)} vendidos`);
    lines.push(product.offerLink || product.productLink);
    return lines.filter(Boolean).join('\n');
  });

  return [intro, notes.join('\n'), blocks.join('\n\n')].filter(Boolean).join('\n\n');
}
