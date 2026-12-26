// Versão 1.0.0
// Criado por Carlos Encarnação

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  commissionPercent,
  matchesFilters,
  normalizeProduct,
  sortProducts,
} from './product.js';

test('comissao fracionaria vira porcentagem', () => {
  assert.equal(commissionPercent('0.27'), 27);
  assert.equal(commissionPercent('0.0850'), 8.5);
  assert.equal(commissionPercent('9'), 9);
});

test('filtra preco, vendas e comissao', () => {
  const product = normalizeProduct({
    itemId: 10,
    productName: 'Vestido plus size',
    priceMin: '100.00',
    commissionRate: '0.10',
    commission: '10.00',
    sales: 12,
  });

  assert.equal(product.commissionPercent, 10);
  assert.equal(product.commissionValue, 10);
  assert.equal(matchesFilters(product, { maxPrice: 130, minSales: 1, minCommission: 9 }), true);
  assert.equal(matchesFilters(product, { maxPrice: 90, minSales: 1, minCommission: 9 }), false);
  assert.equal(matchesFilters(product, { maxPrice: 130, minSales: 100, minCommission: 9 }), false);
  assert.equal(matchesFilters(product, { maxPrice: 130, minSales: 1, minCommission: 15 }), false);
});

test('ordena por valor de comissao e por menor preco', () => {
  const cheap = normalizeProduct({
    itemId: 1,
    productName: 'Barato',
    priceMin: '10.00',
    commissionRate: '0.05',
    commission: '0.50',
    sales: 0,
  });
  const rich = normalizeProduct({
    itemId: 2,
    productName: 'Comissao alta',
    priceMin: '80.00',
    commissionRate: '0.20',
    commission: '16.00',
    sales: 40,
  });

  const byValue = sortProducts([cheap, rich], 'value_desc');
  const byPrice = sortProducts([rich, cheap], 'price_asc');
  assert.equal(byValue[0].itemId, '2');
  assert.equal(byPrice[0].itemId, '1');
});

test('filtra por comissao em reais, sozinha ou junto com a porcentagem', () => {
  const product = normalizeProduct({ itemId: 3, priceMin: '100.00', commissionRate: '0.08', commission: '8.00' });
  assert.equal(matchesFilters(product, { minCommissionValue: 6, maxCommissionValue: 9.99 }), true);
  assert.equal(matchesFilters(product, { minCommissionValue: 10 }), false);
  assert.equal(matchesFilters(product, { maxCommissionValue: 7 }), false);
  assert.equal(matchesFilters(product, { minCommission: 9, minCommissionValue: 6 }), false);
  assert.equal(matchesFilters(product, { minCommission: 5, minCommissionValue: 6 }), true);
});

test('filtra por nota minima e trata produto sem avaliacao', () => {
  const rated = normalizeProduct({ itemId: 4, priceMin: '20', ratingStar: '4.9' });
  const low = normalizeProduct({ itemId: 5, priceMin: '20', ratingStar: '4.6' });
  const unrated = normalizeProduct({ itemId: 6, priceMin: '20', ratingStar: '0' });
  assert.equal(rated.rating, 4.9);
  assert.equal(matchesFilters(rated, { minRating: 4.8 }), true);
  assert.equal(matchesFilters(low, { minRating: 4.8 }), false);
  assert.equal(matchesFilters(unrated, { minRating: 4.8 }), false);
  assert.equal(matchesFilters(unrated, { minRating: 4.8, includeUnrated: true }), true);
  assert.equal(matchesFilters(unrated, {}), true);
});
