// Versão 1.0.1
// Criado por Carlos Encarnação

const PRODUCT_FIELDS = `
  itemId
  productName
  productLink
  offerLink
  imageUrl
  priceMin
  priceMax
  priceDiscountRate
  sales
  ratingStar
  commissionRate
  sellerCommissionRate
  shopeeCommissionRate
  commission
  shopId
  shopName
`;

const ERRORS = {
  10000: 'A Shopee teve um erro interno. Tente de novo em alguns segundos.',
  10010: 'A consulta foi recusada. Vale revisar os filtros.',
  10020: 'Assinatura inválida. Confira o App ID e o Secret da Open API.',
  10030: 'A Shopee limitou as consultas. O que já foi encontrado foi mantido.',
  10035: 'Esta conta ainda não tem acesso à Open API de afiliados.',
  11001: 'A Shopee recusou um parâmetro da busca.',
};

export function shopeeErrorFromBody(body) {
  const apiError = body?.errors?.[0];
  if (!apiError) return null;
  const code = apiError.extensions?.code;
  return {
    code,
    message: ERRORS[code] || apiError.extensions?.message || apiError.message || 'Erro na API Shopee.',
  };
}

export async function signPayload(appId, secret, payload) {
  const timestamp = Math.floor(Date.now() / 1000);
  const encoded = new TextEncoder().encode(`${appId}${timestamp}${payload}${secret}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  const signature = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  return `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`;
}

function productQuery(hasKeyword) {
  const variableDefs = [
    hasKeyword ? '$keyword: String' : '',
    '$page: Int',
    '$limit: Int',
    '$sortType: Int',
    '$listType: Int',
  ].filter(Boolean).join(', ');
  const args = [
    hasKeyword ? 'keyword: $keyword' : '',
    'page: $page',
    'limit: $limit',
    'sortType: $sortType',
    'listType: $listType',
  ].filter(Boolean).join(', ');

  return `query Busca(${variableDefs}) {
    productOfferV2(${args}) {
      nodes { ${PRODUCT_FIELDS} }
      pageInfo { page limit hasNextPage }
    }
  }`;
}

export function productOfferPayload({ keyword, page, limit, sortType, listType }) {
  const hasKeyword = Boolean(keyword);
  const variables = { page, limit, sortType, listType };
  if (hasKeyword) variables.keyword = keyword;
  return JSON.stringify({ query: productQuery(hasKeyword), variables });
}

export function shortLinkPayload(originUrl) {
  return JSON.stringify({
    query: `mutation Link($originUrl: String!, $subIds: [String!]) {
      generateShortLink(input: { originUrl: $originUrl, subIds: $subIds }) { shortLink }
    }`,
    variables: { originUrl, subIds: ['whatsapp', 'garimpo'] },
  });
}

export function isAllowedAffiliatePayload(payload) {
  if (typeof payload !== 'string' || payload.length > 12000) return false;
  let body;
  try {
    body = JSON.parse(payload);
  } catch {
    return false;
  }
  const query = String(body?.query || '');
  if (/conversionReport|validatedReport/.test(query)) return false;
  return /productOfferV2/.test(query) || /generateShortLink/.test(query);
}
