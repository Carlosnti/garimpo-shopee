// Versão 1.0.1
// Criado por Carlos Encarnação

async function loadImageFile(imageUrl) {
  if (!imageUrl) return null;
  const response = await fetch(`/api/image?url=${encodeURIComponent(imageUrl)}`);
  if (!response.ok) return null;
  const blob = await response.blob();
  if (!blob.type.startsWith('image/')) return null;
  const extension = blob.type.includes('png') ? 'png' : 'jpg';
  return new File([blob], `oferta.${extension}`, { type: blob.type });
}

// Plano B para navegador embutido (WhatsApp, Instagram) e celular antigo, onde a área de
// transferência moderna falha. Precisa rodar dentro do toque da pessoa.
function copyWithSelection(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
  document.body.appendChild(field);
  field.focus();
  field.select();
  field.setSelectionRange(0, text.length);
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } finally {
    document.body.removeChild(field);
  }
  if (!copied) throw new Error('Não foi possível copiar.');
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // cai no plano B abaixo
    }
  }
  copyWithSelection(text);
}

/** Celular e tablet abrem o menu de compartilhar do aparelho; computador só copia. */
export function canNativeShare() {
  return Boolean(navigator.share) && window.matchMedia?.('(pointer: coarse)').matches;
}

export async function prepareWhatsApp({ caption, imageUrl }) {
  const file = await loadImageFile(imageUrl).catch(() => null);
  if (file && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], text: caption, title: 'Oferta' });
    return 'share';
  }

  await copyText(caption);
  if (!file) return 'clipboard';

  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
  return 'clipboard-download';
}
