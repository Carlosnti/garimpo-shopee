// Versão 1.1.0
// Criado por Carlos Encarnação

import { isSaturated } from '../../shared/affiliates.js';
import { formatNumber } from '../../shared/product.js';
import { PAGE_SIZE } from '../modes.js';
import { ProductCard } from './ProductCard.jsx';

export function Results({
  mode,
  status,
  progress,
  error,
  warning,
  analyzed,
  terms,
  order,
  products,
  page,
  onPage,
  selectedIds,
  favoriteIds,
  onToggleSelected,
  onTogglePage,
  onToggleFavorite,
  actions,
  affiliateCounts,
  onAffiliateChange,
  hideSaturated,
  onHideSaturated,
}) {
  const shown = hideSaturated ? products.filter((item) => !isSaturated(item, affiliateCounts)) : products;
  const hiddenCount = products.length - shown.length;
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = shown.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const pageSelected = visible.length > 0 && visible.every((item) => selectedIds.has(item.itemId));

  return (
    <section className="results" aria-live="polite">
      {status === 'loading' && (
        <div className="status-banner">
          <strong>
            Página {progress?.page || 1} de {progress?.maxPages || '…'}
          </strong>
          <span>
            Analisou {formatNumber(progress?.analyzed || 0)} · encontrou {formatNumber(progress?.found || 0)}
          </span>
          {progress?.term && <span>Buscando “{progress.term}”</span>}
        </div>
      )}

      {error && <div className="status-banner is-error">{error}</div>}
      {warning && <div className="status-banner is-warn">{warning}</div>}

      {status === 'done' && (
        <div className="results-head">
          <div>
            <h2>{formatNumber(shown.length)} produtos no filtro</h2>
            <p>Analisou {formatNumber(analyzed)} e separou estes. {mode.tip}</p>
            {order && <p>Varredura em ordem de {order}.</p>}
            {terms?.length > 1 && <p>Nomes buscados: {terms.join(', ')}</p>}
            <p className="hint">
              Comissão estimada: o vendedor pode retirar o extra dele. Confirme no painel da Shopee antes de divulgar.
            </p>
          </div>
          {mode.id === 'clicks' && visible.length > 0 && (
            <button type="button" className="button ghost small" onClick={() => onTogglePage(visible, !pageSelected)}>
              {pageSelected ? 'Limpar página' : 'Selecionar página'}
            </button>
          )}
        </div>
      )}

      {status === 'done' && products.length > 0 && (
        <label className="check-row saturated-toggle">
          <input
            type="checkbox"
            checked={hideSaturated}
            onChange={(event) => onHideSaturated(event.target.checked)}
          />
          <span>
            Esconder quando afiliados &gt; vendidos
            {hiddenCount > 0 ? ` (${hiddenCount} escondido${hiddenCount > 1 ? 's' : ''})` : ''}
            <small className="hint"> Só vale para os itens em que você digitou os afiliados.</small>
          </span>
        </label>
      )}

      {status === 'idle' && products.length === 0 && (
        <div className="empty">
          <h2>Pronto para garimpar</h2>
          <p>Escolha a estratégia e busque. A varredura olha várias páginas e só mostra o que passar no filtro.</p>
        </div>
      )}

      {status === 'done' && shown.length === 0 && (
        <div className="empty">
          <h2>Nenhum produto passou</h2>
          <p>
            {products.length > 0
              ? 'Todos os produtos foram escondidos por terem mais afiliados que vendas. Desmarque a opção acima para vê-los.'
              : `Foram analisados ${formatNumber(analyzed)}. Afrouxe a comissão, a nota mínima ou as vendas mínimas, ou aumente o preço máximo.`}
          </p>
        </div>
      )}

      {status === 'loading' && products.length === 0 && (
        <div className="product-grid" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton-card" />)}
        </div>
      )}

      {visible.length > 0 && (
        <div className="product-grid">
          {visible.map((product) => (
            <ProductCard
              key={product.itemId}
              product={product}
              selectable={mode.id === 'clicks'}
              selected={selectedIds.has(product.itemId)}
              favorite={favoriteIds.has(product.itemId)}
              onToggleSelected={onToggleSelected}
              onToggleFavorite={onToggleFavorite}
              affiliateCounts={affiliateCounts}
              onAffiliateChange={onAffiliateChange}
              actions={actions}
            />
          ))}
        </div>
      )}

      {shown.length > PAGE_SIZE && (
        <div className="pager">
          <button type="button" className="button ghost" onClick={() => onPage(safePage - 1)} disabled={safePage === 1}>
            Anterior
          </button>
          <span>Página {safePage} de {pageCount}</span>
          <button type="button" className="button ghost" onClick={() => onPage(safePage + 1)} disabled={safePage === pageCount}>
            Próxima
          </button>
        </div>
      )}
    </section>
  );
}
