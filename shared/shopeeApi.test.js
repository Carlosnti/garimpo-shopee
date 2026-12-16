// Versão 1.0.1
// Criado por Carlos Encarnação

import assert from 'node:assert/strict';
import test from 'node:test';
import { isAllowedAffiliatePayload, productOfferPayload, signPayload } from './shopeeApi.js';

test('assinatura sai no formato da Shopee e não revela o secret', async () => {
  const payload = productOfferPayload({
    keyword: 'vestido',
    page: 1,
    limit: 20,
    sortType: 5,
  });
  const header = await signPayload('meu-app', 'segredo-que-nao-pode-vazar', payload);
  assert.match(header, /^SHA256 Credential=meu-app, Timestamp=\d+, Signature=[a-f0-9]{64}$/);
  assert.equal(header.includes('segredo-que-nao-pode-vazar'), false);
  assert.equal(payload.includes('segredo'), false);
});

test('a busca de produto não envia listType, que só aceita 0, 2, 3, 4 e 5', () => {
  const payload = productOfferPayload({ keyword: 'vestido', page: 1, limit: 50, sortType: 5 });
  assert.equal(payload.includes('listType'), false);
});

test('o proxy só aceita busca de produto e link curto', () => {
  assert.equal(isAllowedAffiliatePayload(productOfferPayload({
    page: 1,
    limit: 10,
    sortType: 5,
  })), true);
  assert.equal(isAllowedAffiliatePayload(JSON.stringify({
    query: 'query { conversionReport(limit: 1) { nodes { conversionId } } }',
  })), false);
  assert.equal(isAllowedAffiliatePayload('nao-json'), false);
});
