// Versão 1.0.1
// Criado por Carlos Encarnação

import { ProductCard } from './ProductCard.jsx';

export function FavoritesView({
  favorites,
  onToggleFavorite,
  affiliateCounts,
  onAffiliateChange,
  actions,
  onClear,
}) {
  if (favorites.length === 0) {
    return (
      <section className="empty wide">
        <h2>Nenhum favorito ainda</h2>
        <p>
          Favorite no garimpo de comissão e volte aqui para revisar. Estoque e quantidade de afiliados continuam na página do produto.
        </p>
      </section>
    );
  }

  return (
    <section className="results">
      <div className="results-head">
        <div>
          <h2>{favorites.length} favoritos neste navegador</h2>
          <p>A lista fica salva só neste aparelho.</p>
        </div>
        <button type="button" className="button ghost small" onClick={onClear}>Limpar favoritos</button>
      </div>
      <div className="product-grid">
        {favorites.map((product) => (
          <ProductCard
            key={product.itemId}
            product={product}
            favorite
            onToggleFavorite={onToggleFavorite}
            affiliateCounts={affiliateCounts}
            onAffiliateChange={onAffiliateChange}
            actions={actions}
          />
        ))}
      </div>
    </section>
  );
}
