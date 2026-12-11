// Versão 1.0.0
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

export async function copyText(text) {
  await navigator.clipboard.writeText(text);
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
