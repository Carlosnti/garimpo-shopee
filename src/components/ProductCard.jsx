// Versão 1.1.0
// Criado por Carlos Encarnação

import { useState } from 'react';
import {
  formatBRL,
  formatNumber,
  formatPercent,
  formatRating,
} from '../../shared/product.js';
import { affiliateCountOf } from '../../shared/affiliates.js';
import { AffiliateField } from './AffiliateField.jsx';
import { CardActions } from './CardActions.jsx';

function estimateNote(product) {
  if (product.sellerCommissionPercent > 0) {
    return `Estimada. Inclui ${formatPercent(product.sellerCommissionPercent)} extra do vendedor, que ele pode retirar. Confirme no painel.`;
  }
  return 'Estimada. Confirme no painel da Shopee.';
}

export function ProductCard({
  product,
  selectable,
  selected,
  favorite,
  affiliateCounts,
  onToggleSelected,
  onToggleFavorite,
  onAffiliateChange,
  actions,
}) {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <article className={`card ${selected ? 'is-selected' : ''}`}>
      <div className="card-media">
        {product.imageUrl && !photoFailed ? (
          <img
            src={`/api/image?url=${encodeURIComponent(product.imageUrl)}`}
            alt=""
            loading="lazy"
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
        <p className="rating">
          {product.rating > 0 ? `★ ${formatRating(product.rating)}` : 'Sem avaliação ainda'}
        </p>
        <p className="estimate-note">{estimateNote(product)}</p>
        <AffiliateField
          product={product}
          count={affiliateCountOf(affiliateCounts, product)}
          onChange={onAffiliateChange}
        />
        {product.shopName && <p className="shop">{product.shopName}</p>}
        <CardActions product={product} actions={actions} />
      </div>
    </article>
  );
}
