// Versão 1.0.0
// Criado por Carlos Encarnação

import assert from 'node:assert/strict';
import test from 'node:test';
import { editDistance, normalizeTerm, variantsFor } from './keywords.js';

test('normaliza acento, caixa e pontuação', () => {
  assert.equal(normalizeTerm('  Fritadeira  Elétrica! '), 'fritadeira eletrica');
});

test('distância de edição conta letras trocadas e faltando', () => {
  assert.equal(editDistance('airfyer', 'airfryer'), 1);
  assert.equal(editDistance('airfrier', 'airfryer'), 1);
  assert.equal(editDistance('abc', 'abc'), 0);
});

test('Airfyer encontra Air fryer e as formas equivalentes', () => {
  const terms = variantsFor('Airfyer').map(normalizeTerm);
  assert.equal(terms[0], 'airfyer');
  assert.ok(terms.includes('air fryer'));
  assert.ok(terms.includes('airfryer'));
});

test('Air fryer ganha a forma colada e o sinônimo', () => {
  const terms = variantsFor('Air fryer').map(normalizeTerm);
  assert.ok(terms.includes('airfryer'));
  assert.ok(terms.includes('fritadeira eletrica'));
});

test('mantém o resto da frase ao trocar o termo', () => {
  const terms = variantsFor('air fryer 5l');
  assert.ok(terms.includes('airfryer 5l'));
  assert.ok(terms.includes('fritadeira eletrica 5l'));
});

test('variações extras entram logo depois do que foi digitado', () => {
  const terms = variantsFor('chaleira', { extra: 'jarra eletrica, aquecedor de agua' });
  assert.deepEqual(terms.slice(0, 3).map(normalizeTerm), ['chaleira', 'jarra eletrica', 'aquecedor de agua']);
});

test('desligado ou vazio não expande', () => {
  assert.deepEqual(variantsFor('Airfyer', { enabled: false }), ['Airfyer']);
  assert.deepEqual(variantsFor('   '), ['']);
});

test('respeita o limite de termos', () => {
  assert.ok(variantsFor('airfyer', { max: 3 }).length <= 3);
});
