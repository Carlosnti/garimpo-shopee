// Versão 1.0.0
// Criado por Carlos Encarnação

import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseSortType, orderLabel, pageCannotMatch } from './scanOrder.js';

test('muitas vendas mínimas varre pelos mais vendidos', () => {
  assert.equal(chooseSortType({ sort: 'value_desc', minSales: 1000 }), 2);
  assert.equal(chooseSortType({ sort: 'value_desc', minSales: 100 }), 2);
});

test('vendas baixas varre pela comissão e menor preço varre por preço', () => {
  assert.equal(chooseSortType({ sort: 'value_desc', minSales: 1 }), 5);
  assert.equal(chooseSortType({ sort: 'percent_desc', minSales: 0 }), 5);
  assert.equal(chooseSortType({ sort: 'price_asc', minSales: 5000 }), 4);
});

test('rótulos legíveis', () => {
  assert.equal(orderLabel(2), 'mais vendidos');
  assert.equal(orderLabel(4), 'menor preço');
  assert.equal(orderLabel(5), 'maior comissão');
});

test('para quando a página inteira ficou abaixo das vendas mínimas', () => {
  const request = { minSales: 1000, maxPrice: 0 };
  assert.equal(pageCannotMatch(2, [{ sales: 500 }, { sales: 40 }], request), true);
  assert.equal(pageCannotMatch(2, [{ sales: 5000 }, { sales: 40 }], request), false);
  assert.equal(pageCannotMatch(2, [], request), false);
});

test('para quando a página inteira passou do preço máximo', () => {
  const request = { minSales: 0, maxPrice: 50 };
  assert.equal(pageCannotMatch(4, [{ priceMin: '80.00' }, { priceMin: '99.90' }], request), true);
  assert.equal(pageCannotMatch(4, [{ priceMin: '30.00' }, { priceMin: '99.90' }], request), false);
  assert.equal(pageCannotMatch(5, [{ sales: 1 }], request), false);
});
