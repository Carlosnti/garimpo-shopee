// Versão 1.0.3
// Criado por Carlos Encarnação

import { matchesFilters, normalizeProduct, sortProducts } from '../../shared/product.js';
import {
  productOfferPayload,
  shopeeErrorFromBody,
  shortLinkPayload,
  signPayload,
} from '../../shared/shopeeApi.js';
import { readCredentials } from './credentials.js';

const DELAY_MS = 700;
const SOFT_ERRORS = new Set([10000, 11001]);

function abortError() {
  const error = new Error('Busca cancelada.');
  error.name = 'AbortError';
  return error;
}

function sleep(ms, shouldStop) {
  return new Promise((resolve) => {
    const started = Date.now();
    const timer = setInterval(() => {
      if (shouldStop() || Date.now() - started >= ms) {
        clearInterval(timer);
        resolve();
      }
    }, 50);
  });
}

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

async function fetchPage({ keyword, page, limit, sortType, signal }) {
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

async function loadPage(state, args, shouldStop) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await fetchPage({ ...args, limit: state.pageSize });
    } catch (error) {
      if (error.name === 'AbortError' || error.code === 10030) throw error;
      if (!SOFT_ERRORS.has(error.code) && attempt > 0) throw error;
      if (SOFT_ERRORS.has(error.code) && state.pageSize > 20) {
        state.pageSize = 20;
        continue;
      }
      if (attempt === 2) throw error;
      await sleep(900, shouldStop);
    }
  }
  throw new Error('A Shopee não respondeu a esta página.');
}

export async function mineProducts(request, { onProgress, signal }) {
  const state = { pageSize: 50 };
  const sortType = request.sort === 'price_asc' ? 4 : 5;
  const shouldStop = () => signal?.aborted;
  const found = new Map();
  const skipped = [];
  let analyzed = 0;
  let warning = '';
  let streak = 0;
  let lastError = null;

  for (let page = 1; page <= request.maxPages; page += 1) {
    if (shouldStop()) throw abortError();

    let pageResult;
    try {
      pageResult = await loadPage(state, { keyword: request.keyword, page, sortType, signal }, shouldStop);
      streak = 0;
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      if (error.code === 10030 && analyzed === 0) throw error;
      lastError = error;
      skipped.push(page);
      streak += 1;
      if (streak >= 3) break;
      onProgress?.({ page, maxPages: request.maxPages, analyzed, found: found.size });
      await sleep(1500, shouldStop);
      continue;
    }

    const nodes = pageResult.nodes || [];
    analyzed += nodes.length;
    for (const node of nodes) {
      const product = normalizeProduct(node);
      if (!product.itemId || found.has(product.itemId)) continue;
      if (matchesFilters(product, request)) found.set(product.itemId, product);
    }

    onProgress?.({ page, maxPages: request.maxPages, analyzed, found: found.size });

    if (!pageResult.hasNextPage || nodes.length === 0) break;
    if (page < request.maxPages) await sleep(DELAY_MS, shouldStop);
  }

  if (analyzed === 0 && lastError) throw lastError;
  if (skipped.length > 0) {
    const stopped = streak >= 3 ? ' A busca parou depois de 3 falhas seguidas.' : '';
    warning = `A Shopee falhou em ${skipped.length} página(s) (${skipped.join(', ')}) e elas foram puladas.${stopped}`;
  }

  return {
    analyzed,
    found: found.size,
    warning,
    products: sortProducts([...found.values()], request.sort),
  };
}
