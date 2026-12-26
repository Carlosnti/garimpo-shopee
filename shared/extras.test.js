// Versão 1.0.0
// Criado por Carlos Encarnação

import assert from 'node:assert/strict';
import test from 'node:test';
import { isSaturated, parseAffiliateCount } from './affiliates.js';
import { termsFor } from './categories.js';
import { buildItemText } from './itemText.js';
import { normalizeProduct } from './product.js';

test('numero de afiliados aceita so digitos', () => {
  assert.equal(parseAffiliateCount('1.250'), 1250);
  assert.equal(parseAffiliateCount(' 42 '), 42);
  assert.equal(parseAffiliateCount(''), null);
  assert.equal(parseAffiliateCount('abc'), null);
});

test('saturado so quando ha numero digitado e ele passa as vendas', () => {
  const product = { itemId: '1', sales: 100 };
  assert.equal(isSaturated(product, { 1: 150 }), true);
  assert.equal(isSaturated(product, { 1: 100 }), false);
  assert.equal(isSaturated(product, {}), false);
});

test('palavra-chave vence a categoria e categoria vira varios termos', () => {
  assert.deepEqual(termsFor({ keyword: 'panela', variants: false, category: 'home_kitchen' }), ['panela']);
  assert.equal(termsFor({ keyword: '', category: 'home_kitchen' }).length, 5);
  assert.deepEqual(termsFor({ keyword: '', category: 'all' }), ['']);
  assert.deepEqual(termsFor({ keyword: '' }), ['']);
});

test('texto do item traz dados, afiliados e os dois links', () => {
  const product = normalizeProduct({
    itemId: 9,
    productName: 'Pote hermetico',
    priceMin: '25.90',
    commissionRate: '0.12',
    commission: '3.11',
    sales: 340,
    ratingStar: '4.9',
    shopName: 'Loja Casa',
    productLink: 'https://shopee.com.br/product/1/9',
  });
  const text = buildItemText(product, { affiliateLink: 'https://s.shopee.com.br/abc', affiliates: 20 });
  assert.match(text, /Pote hermetico/);
  assert.match(text, /Comissão estimada: .*3,11.* \(12%\)/);
  assert.match(text, /Afiliados: 20/);
  assert.match(text, /Nota: 4,9/);
  assert.match(text, /Link de afiliada: https:\/\/s\.shopee\.com\.br\/abc/);
  assert.match(text, /Link do produto: https:\/\/shopee\.com\.br\/product\/1\/9/);
});
