// Versão 1.0.1
// Criado por Carlos Encarnação

import { matchesFilters, normalizeProduct, sortProducts } from '../../shared/product.js';
import {
  productOfferPayload,
  shopeeErrorFromBody,
  shortLinkPayload,
  signPayload,
} from '../../shared/shopeeApi.js';
import { readCredentials } from './credentials.js';

const DELAY_MS = 400;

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

async function fetchPage({ keyword, page, limit, sortType, listType, signal }) {
  const payload = productOfferPayload({ keyword, page, limit, sortType, listType });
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

export async function mineProducts(request, { onProgress, signal }) {
  let pageSize = 50;
  let reduced = false;
  let analyzed = 0;
  let warning = '';
  const found = new Map();
  const sortType = request.sort === 'price_asc' ? 4 : 5;
  const listType = request.mode === 'commission' ? 1 : 0;
  const shouldStop = () => signal?.aborted;

  for (let page = 1; page <= request.maxPages; page += 1) {
    if (shouldStop()) {
      const abort = new Error('Busca cancelada.');
      abort.name = 'AbortError';
      throw abort;
    }

    let pageResult;
    try {
      pageResult = await fetchPage({
        keyword: request.keyword,
        page,
        limit: pageSize,
        sortType,
        listType,
        signal,
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      if (error.code === 10030) throw error;
      if (error.code === 11001 && !reduced) {
        reduced = true;
        pageSize = 20;
        page -= 1;
        continue;
      }
      if (error.code !== 11001) {
        try {
          await sleep(700, shouldStop);
          pageResult = await fetchPage({
            keyword: request.keyword,
            page,
            limit: pageSize,
            sortType,
            listType,
            signal,
          });
        } catch (retryError) {
          if (retryError.name === 'AbortError') throw retryError;
          if (analyzed > 0) {
            warning = retryError.message || 'A varredura parou antes da última página.';
            break;
          }
          throw retryError;
        }
      } else if (analyzed > 0) {
        warning = error.message || 'A varredura parou antes da última página.';
        break;
      } else {
        throw error;
      }
    }

    const nodes = pageResult.nodes || [];
    analyzed += nodes.length;
    for (const node of nodes) {
      const product = normalizeProduct(node);
      if (!product.itemId || found.has(product.itemId)) continue;
      if (matchesFilters(product, request)) found.set(product.itemId, product);
    }

    onProgress?.({
      page,
      maxPages: request.maxPages,
      analyzed,
      found: found.size,
    });

    if (!pageResult.hasNextPage || nodes.length === 0) break;
    if (page < request.maxPages) await sleep(DELAY_MS, shouldStop);
  }

  return {
    analyzed,
    found: found.size,
    warning,
    products: sortProducts([...found.values()], request.sort),
  };
}
