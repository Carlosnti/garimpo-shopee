// Versão 1.0.7
// Criado por Carlos Encarnação

import { termsFor } from '../../shared/categories.js';
import { matchesFilters, normalizeProduct, sortProducts } from '../../shared/product.js';
import { chooseSortType, orderLabel, pageCannotMatch } from '../../shared/scanOrder.js';
import { fetchPage } from './shopeeClient.js';

const DELAY_MS = 700;
const SOFT_ERRORS = new Set([10000, 11001]);
const MAX_FAILURES_IN_ROW = 3;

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

async function loadPage(state, args, shouldStop, canShrink) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await fetchPage({ ...args, limit: state.pageSize });
    } catch (error) {
      if (error.name === 'AbortError' || error.code === 10030) throw error;
      if (!SOFT_ERRORS.has(error.code) && attempt > 0) throw error;
      // Só encolhe a página antes da primeira que deu certo. Depois disso, mudar o tamanho
      // embaralharia a numeração das páginas e a varredura repetiria ou perderia itens.
      if (SOFT_ERRORS.has(error.code) && canShrink && state.pageSize > 20) {
        state.pageSize = 20;
        continue;
      }
      if (attempt === 2) throw error;
      await sleep(900, shouldStop);
    }
  }
  throw new Error('A Shopee não respondeu a esta página.');
}

function collect(ctx, nodes) {
  ctx.analyzed += nodes.length;
  for (const node of nodes) {
    const product = normalizeProduct(node);
    if (!product.itemId || ctx.found.has(product.itemId)) continue;
    if (matchesFilters(product, ctx.request)) ctx.found.set(product.itemId, product);
  }
}

async function scanTerm(ctx, term, budget) {
  let failures = 0;
  for (let page = 1; page <= budget; page += 1) {
    if (ctx.shouldStop()) throw abortError();
    ctx.pagesUsed += 1;

    let result;
    try {
      result = await loadPage(
        ctx.state,
        { keyword: term, page, sortType: ctx.sortType, signal: ctx.signal },
        ctx.shouldStop,
        ctx.analyzed === 0,
      );
      failures = 0;
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      if (error.code === 10030 && ctx.analyzed === 0) throw error;
      ctx.lastError = error;
      ctx.skipped += 1;
      failures += 1;
      ctx.report(term);
      if (failures >= MAX_FAILURES_IN_ROW) {
        ctx.gaveUp = true;
        return;
      }
      await sleep(1500, ctx.shouldStop);
      continue;
    }

    const nodes = result.nodes || [];
    collect(ctx, nodes);
    ctx.report(term);
    if (!result.hasNextPage || nodes.length === 0) return;
    if (pageCannotMatch(ctx.sortType, nodes, ctx.request)) return;
    if (page < budget) await sleep(DELAY_MS, ctx.shouldStop);
  }
}

function buildWarning(ctx) {
  if (ctx.skipped === 0) return '';
  const stopped = ctx.gaveUp ? ' Uma das buscas parou depois de 3 falhas seguidas.' : '';
  return `A Shopee falhou em ${ctx.skipped} página(s) e elas foram puladas.${stopped}`;
}

export async function mineProducts(request, { onProgress, signal }) {
  const terms = termsFor(request);
  const ctx = {
    request,
    signal,
    state: { pageSize: 50 },
    sortType: chooseSortType(request),
    shouldStop: () => signal?.aborted,
    found: new Map(),
    analyzed: 0,
    pagesUsed: 0,
    skipped: 0,
    gaveUp: false,
    lastError: null,
    report: (term) => onProgress?.({
      page: ctx.pagesUsed,
      maxPages: request.maxPages,
      analyzed: ctx.analyzed,
      found: ctx.found.size,
      term,
    }),
  };

  // Parar a busca não joga fora o que já passou no filtro: devolve o parcial com cancelled = true.
  let cancelled = false;
  try {
    for (let index = 0; index < terms.length; index += 1) {
      const pagesLeft = request.maxPages - ctx.pagesUsed;
      if (pagesLeft <= 0) break;
      const budget = Math.max(1, Math.floor(pagesLeft / (terms.length - index)));
      await scanTerm(ctx, terms[index], budget);
    }
  } catch (error) {
    if (error.name !== 'AbortError') throw error;
    cancelled = true;
  }

  if (!cancelled && ctx.analyzed === 0 && ctx.lastError) throw ctx.lastError;

  return {
    cancelled,
    analyzed: ctx.analyzed,
    found: ctx.found.size,
    warning: buildWarning(ctx),
    terms: terms.filter(Boolean),
    order: orderLabel(ctx.sortType),
    products: sortProducts([...ctx.found.values()], request.sort),
  };
}
