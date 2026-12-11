// Versão 1.0.1
// Criado por Carlos Encarnação

import { useEffect, useState } from 'react';
import { createShortLink } from '../api.js';
import { buildOfferText } from '../lib/offers.js';
import { copyText, prepareWhatsApp } from '../lib/share.js';

export function OfferDialog({ open, products, onClose, onToast }) {
  const [intro, setIntro] = useState('Miga, corre para aproveitar');
  const [coupon, setCoupon] = useState('');
  const [pix, setPix] = useState('');
  const [text, setText] = useState('');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDirty(false);
    setText('');
  }, [open, products]);

  if (!open) return null;

  const resolveLinks = async () => {
    const resolved = [];
    for (const product of products) {
      if (product.offerLink) {
        resolved.push(product);
        continue;
      }
      const shortLink = await createShortLink(product.productLink);
      resolved.push({ ...product, offerLink: shortLink });
    }
    return resolved;
  };

  const generate = async () => {
    setBusy(true);
    try {
      const withLinks = await resolveLinks();
      setText(buildOfferText(withLinks, { intro, coupon, pix }));
      setDirty(false);
      onToast('Oferta montada. Você pode editar o texto antes de enviar.');
    } catch (error) {
      onToast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const copyCaption = async () => {
    if (!text.trim()) {
      onToast('Gere a oferta antes de copiar.');
      return;
    }
    try {
      await copyText(text);
      onToast('Legenda copiada.');
    } catch {
      onToast('Não foi possível copiar. Selecione o texto manualmente.');
    }
  };

  const share = async () => {
    if (!text.trim()) {
      onToast('Gere a oferta antes de preparar o WhatsApp.');
      return;
    }
    setBusy(true);
    try {
      const method = await prepareWhatsApp({
        caption: text,
        imageUrl: products[0]?.imageUrl,
      });
      if (method === 'share') onToast('Compartilhamento aberto. Escolha o WhatsApp.');
      if (method === 'clipboard') onToast('Legenda copiada. Cole no grupo.');
      if (method === 'clipboard-download') {
        onToast('Legenda copiada e foto baixada. Anexe a foto e cole o texto no WhatsApp.');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') onToast('Não foi possível preparar a mensagem.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="sheet sheet-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <h2 id="offer-title">Oferta para WhatsApp</h2>
          <button type="button" className="button ghost small" onClick={onClose}>Fechar</button>
        </div>
        <p className="hint">
          {products.length} produto(s). O envio é manual: você cola no grupo, sem API do WhatsApp, para evitar bloqueio e custo por mensagem.
        </p>
        <div className="field-grid">
          <label>
            Frase inicial
            <input value={intro} onChange={(event) => setIntro(event.target.value)} />
          </label>
          <label>
            Cupom
            <input value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Opcional" />
          </label>
          <label>
            Valor no PIX
            <input value={pix} onChange={(event) => setPix(event.target.value)} placeholder="Opcional" />
          </label>
        </div>
        <div className="action-row">
          <button type="button" className="button primary" onClick={generate} disabled={busy}>
            {busy ? 'Gerando...' : 'Gerar links e ofertas'}
          </button>
        </div>
        <label>
          Mensagem
          <textarea
            rows={12}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setDirty(true);
            }}
            placeholder="A oferta aparece aqui para você editar."
          />
        </label>
        {dirty && <p className="hint">Texto editado na mão. Gerar de novo substitui esta versão.</p>}
        <div className="action-row">
          <button type="button" className="button ghost" onClick={copyCaption} disabled={busy}>Copiar legenda</button>
          <button type="button" className="button primary" onClick={share} disabled={busy}>
            Preparar foto + legenda
          </button>
        </div>
      </div>
    </div>
  );
}
