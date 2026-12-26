// Versão 1.0.0
// Criado por Carlos Encarnação

import { useMemo, useRef } from 'react';
import { affiliateCountOf } from '../../shared/affiliates.js';
import { buildItemText } from '../../shared/itemText.js';
import { createShortLink } from '../api.js';
import { canNativeShare, copyText } from './share.js';

/**
 * Ações dos botões do card. Cada cópia devolve true quando deu certo, para o botão
 * mostrar "Copiado!" além do aviso na tela.
 */
export function useLinkActions({ setToast, affiliateCounts }) {
  const generated = useRef(new Map());

  return useMemo(() => {
    const openProduct = (product) => {
      const url = product.productLink || product.offerLink;
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    };

    const knownAffiliateLink = (product) => product.offerLink || generated.current.get(product.itemId) || '';

    const copyAffiliate = async (product) => {
      let link = knownAffiliateLink(product);
      let fresh = false;
      if (!link) {
        try {
          if (!product.productLink) throw new Error('Este produto veio sem link.');
          link = await createShortLink(product.productLink);
          generated.current.set(product.itemId, link);
          fresh = true;
        } catch (error) {
          setToast(`Não foi possível gerar o link de afiliada. ${error.message}`);
          return false;
        }
      }
      try {
        await copyText(link);
        setToast('Link de afiliada copiado.');
        return true;
      } catch {
        // Depois de esperar a rede, alguns celulares já não aceitam copiar. O link fica pronto.
        setToast(fresh ? 'Link de afiliada pronto. Toque em copiar de novo.' : 'Não foi possível copiar o link.');
        return false;
      }
    };

    const copyProductLink = async (product) => {
      if (!product.productLink) {
        setToast('Este produto veio sem link da página.');
        return false;
      }
      try {
        await copyText(product.productLink);
        setToast('Link do produto copiado.');
        return true;
      } catch {
        setToast('Não foi possível copiar o link.');
        return false;
      }
    };

    const shareItem = async (product) => {
      const text = buildItemText(product, {
        affiliateLink: knownAffiliateLink(product),
        affiliates: affiliateCountOf(affiliateCounts, product),
      });
      if (canNativeShare()) {
        try {
          await navigator.share({ title: product.name, text });
          return true;
        } catch (error) {
          if (error?.name === 'AbortError') return false;
        }
      }
      try {
        await copyText(text);
        setToast('Item copiado com dados e links.');
        return true;
      } catch {
        setToast('Não foi possível copiar o item.');
        return false;
      }
    };

    return { openProduct, copyAffiliate, copyProductLink, shareItem };
  }, [setToast, affiliateCounts]);
}
