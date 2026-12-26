// Versão 1.0.0
// Criado por Carlos Encarnação

import { useEffect, useRef, useState } from 'react';

const FEEDBACK_MS = 1600;

export function CardActions({ product, actions }) {
  const [done, setDone] = useState('');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (key, action) => async () => {
    const ok = await action(product);
    if (!ok) return;
    setDone(key);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(''), FEEDBACK_MS);
  };

  const label = (key, idle, finished) => (done === key ? finished : idle);
  const hasLink = Boolean(product.productLink || product.offerLink);

  return (
    <div className="card-actions">
      <button
        type="button"
        className="button"
        onClick={() => actions.openProduct(product)}
        disabled={!hasLink}
      >
        Ver na Shopee
      </button>
      <button
        type="button"
        className="button primary"
        onClick={run('affiliate', actions.copyAffiliate)}
        disabled={!hasLink}
      >
        {label('affiliate', 'Link de afiliada', 'Copiado ✓')}
      </button>
      <button
        type="button"
        className="button ghost"
        onClick={run('product', actions.copyProductLink)}
        disabled={!product.productLink}
      >
        {label('product', 'Link do produto', 'Copiado ✓')}
      </button>
      <button
        type="button"
        className="button ghost"
        onClick={run('item', actions.shareItem)}
      >
        {label('item', 'Compartilhar item', 'Pronto ✓')}
      </button>
    </div>
  );
}
