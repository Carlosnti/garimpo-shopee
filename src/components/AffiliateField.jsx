// Versão 1.0.0
// Criado por Carlos Encarnação

import { useEffect, useState } from 'react';
import { isSaturated, parseAffiliateCount } from '../../shared/affiliates.js';
import { formatNumber } from '../../shared/product.js';

/**
 * A Shopee não informa quantos afiliados divulgam o item. Digite o número que aparece na
 * página do produto e o card compara com as vendas.
 */
export function AffiliateField({ product, count, onChange }) {
  const [draft, setDraft] = useState(count ?? '');

  useEffect(() => {
    setDraft(count ?? '');
  }, [count]);

  const commit = () => {
    const parsed = parseAffiliateCount(draft);
    setDraft(parsed ?? '');
    if (parsed !== (count ?? null)) onChange(product.itemId, parsed);
  };

  const saturated = isSaturated(product, { [product.itemId]: count });

  return (
    <div className={`affiliate-row ${saturated ? 'is-saturated' : ''}`}>
      <label className="affiliate-input">
        <span>Afiliados</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={draft}
          placeholder="digite"
          onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 9))}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
        />
      </label>
      <span className="affiliate-sold">× {formatNumber(product.sales)} vendidos</span>
      {saturated && <strong className="affiliate-flag">Saturado: mais afiliados que vendas</strong>}
    </div>
  );
}
