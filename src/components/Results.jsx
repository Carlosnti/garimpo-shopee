// Versão 1.0.2
// Criado por Carlos Encarnação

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
  onOpen,
  onCopy,
}) {
  const pageCount = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = products.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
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
            <h2>{formatNumber(products.length)} produtos no filtro</h2>
            <p>Analisou {formatNumber(analyzed)} e separou estes. {mode.tip}</p>
            {order && <p>Varredura em ordem de {order}.</p>}
            {terms?.length > 1 && <p>Nomes buscados: {terms.join(', ')}</p>}
          </div>
          {mode.id === 'clicks' && visible.length > 0 && (
            <button type="button" className="button ghost small" onClick={() => onTogglePage(visible, !pageSelected)}>
              {pageSelected ? 'Limpar página' : 'Selecionar página'}
            </button>
          )}
        </div>
      )}

      {status === 'idle' && products.length === 0 && (
        <div className="empty">
          <h2>Pronto para garimpar</h2>
          <p>Escolha a estratégia e busque. A varredura olha várias páginas e só mostra o que passar no filtro.</p>
        </div>
      )}

      {status === 'done' && products.length === 0 && (
        <div className="empty">
          <h2>Nenhum produto passou</h2>
          <p>
            Foram analisados {formatNumber(analyzed)}. Afrouxe a comissão, aumente o preço máximo ou baixe as vendas mínimas.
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
              onOpen={onOpen}
              onCopy={onCopy}
            />
          ))}
        </div>
      )}

      {products.length > PAGE_SIZE && (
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
