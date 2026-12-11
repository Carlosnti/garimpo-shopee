// Versão 1.0.0
// Criado por Carlos Encarnação

import { useState } from 'react';
import { formatBRL, formatNumber, formatPercent } from '../../shared/product.js';

export function ProductCard({
  product,
  selectable,
  selected,
  favorite,
  onToggleSelected,
  onToggleFavorite,
  onOpen,
  onCopy,
}) {
  const link = product.productLink || product.offerLink;
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <article className={`card ${selected ? 'is-selected' : ''}`}>
      <div className="card-media">
        {product.imageUrl && !photoFailed ? (
          <img
            src={`/api/image?url=${encodeURIComponent(product.imageUrl)}`}
            alt=""
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <div className="photo-fallback">Sem foto</div>
        )}
        {product.discountRate > 0 && <span className="badge">-{product.discountRate}%</span>}
        <button
          type="button"
          className={`icon-button favorite ${favorite ? 'is-on' : ''}`}
          aria-pressed={favorite}
          aria-label={favorite ? 'Remover dos favoritos' : 'Favoritar produto'}
          onClick={() => onToggleFavorite(product)}
        >
          {favorite ? '★' : '☆'}
        </button>
        {selectable && (
          <label className="select-box">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelected(product)}
            />
            <span>Selecionar</span>
          </label>
        )}
      </div>

      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="price">{product.price > 0 ? formatBRL(product.price) : 'Preço indisponível'}</p>
        <p className="meta">
          <span className="commission">
            {formatBRL(product.commissionValue)} · {formatPercent(product.commissionPercent)}
          </span>
          <span>{formatNumber(product.sales)} vendas</span>
        </p>
        {product.shopName && <p className="shop">{product.shopName}</p>}
        <div className="card-actions">
          <button type="button" className="button small" onClick={() => onOpen(link)} disabled={!link}>
            Ver na Shopee
          </button>
          <button
            type="button"
            className="button small ghost"
            onClick={() => onCopy(product.offerLink || product.productLink)}
            disabled={!product.offerLink && !product.productLink}
          >
            Copiar link
          </button>
        </div>
      </div>
    </article>
  );
}
