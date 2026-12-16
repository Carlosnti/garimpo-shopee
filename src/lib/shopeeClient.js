// Versão 1.0.0
// Criado por Carlos Encarnação

import {
  productOfferPayload,
  shopeeErrorFromBody,
  shortLinkPayload,
  signPayload,
} from '../../shared/shopeeApi.js';
import { readCredentials } from './credentials.js';

async function forward(payload, authorization, signal) {
  const response = await fetch('/api/shopee', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload, authorization }),
    signal,
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(json?.error || 'Não foi possível falar com a Shopee.');
  }
  const failure = shopeeErrorFromBody(json?.body);
  if (failure) {
    const error = new Error(failure.message);
    error.code = failure.code;
    throw error;
  }
  if (!json?.body?.data) throw new Error('A Shopee não devolveu dados.');
  return json.body.data;
}

async function signedCall(payload, signal) {
  const credentials = readCredentials();
  if (!credentials.appId || !credentials.secret) {
    throw new Error('Salve o App ID e o Secret da Open API nas configurações.');
  }
  const authorization = await signPayload(credentials.appId, credentials.secret, payload);
  return forward(payload, authorization, signal);
}

export async function fetchPage({ keyword, page, limit, sortType, signal }) {
  const payload = productOfferPayload({ keyword, page, limit, sortType });
  const data = await signedCall(payload, signal);
  const connection = data.productOfferV2;
  if (!connection) throw new Error('A Shopee não devolveu a lista de produtos.');
  return {
    nodes: connection.nodes || [],
    hasNextPage: Boolean(connection.pageInfo?.hasNextPage),
  };
}

export async function createShortLink(originUrl) {
  let url;
  try {
    url = new URL(String(originUrl || ''));
  } catch {
    throw new Error('Link de produto inválido.');
  }
  if (url.protocol !== 'https:' || !/(^|\.)shopee\.com\.br$/i.test(url.hostname)) {
    throw new Error('O link precisa ser HTTPS da Shopee.');
  }
  const data = await signedCall(shortLinkPayload(url.toString()));
  const shortLink = data?.generateShortLink?.shortLink;
  if (!shortLink) throw new Error('A Shopee não devolveu o link de afiliado.');
  return shortLink;
}
