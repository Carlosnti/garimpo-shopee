// Versão 1.0.0
// Criado por Carlos Encarnação

const MAX_TERMS = 5;

// O primeiro termo de cada grupo é o nome principal. Todos são tratados como equivalentes.
const SYNONYM_GROUPS = [
  ['air fryer', 'airfryer', 'fritadeira eletrica', 'fritadeira sem oleo'],
  ['smartwatch', 'smart watch', 'relogio inteligente'],
  ['plus size', 'plussize', 'tamanho grande'],
  ['ferro de passar', 'ferro a vapor', 'ferro de passar roupa'],
  ['aspirador de po', 'aspirador portatil'],
  ['luminaria', 'abajur'],
  ['moletom', 'blusa de frio'],
  ['camera de seguranca', 'camera wifi', 'camera ip'],
  ['fone bluetooth', 'fone de ouvido bluetooth', 'headphone bluetooth'],
  ['liquidificador', 'liquidificador portatil'],
];

export function normalizeTerm(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function compact(term) {
  return term.replace(/ /g, '');
}

export function editDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}

function tolerance(length) {
  if (length < 5) return 0;
  return length < 9 ? 1 : 2;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function groupVariants(base) {
  const found = [];
  for (const group of SYNONYM_GROUPS) {
    for (const term of group) {
      const pattern = new RegExp(`(^| )${escapeRegex(term)}( |$)`);
      if (pattern.test(base)) {
        for (const other of group) {
          if (other !== term) found.push(base.replace(pattern, `$1${other}$2`));
        }
        continue;
      }
      const distance = editDistance(compact(base), compact(term));
      if (distance > 0 && distance <= tolerance(compact(term).length)) {
        found.push(...group);
      }
    }
  }
  return found;
}

/**
 * Devolve os nomes que a busca deve tentar. O primeiro é sempre o que a pessoa digitou.
 * Sem palavra-chave devolve [''], que a Shopee entende como busca geral.
 */
export function variantsFor(keyword, { enabled = true, extra = '', max = MAX_TERMS } = {}) {
  const typed = String(keyword || '').trim();
  const base = normalizeTerm(typed);
  if (!base) return [''];
  if (!enabled) return [typed];

  const extras = String(extra || '').split(',').map(normalizeTerm).filter(Boolean);
  const words = base.split(' ').length;
  const candidates = [typed, ...extras];
  if (words > 1 && words <= 2) candidates.push(compact(base));
  candidates.push(...groupVariants(base));

  const seen = new Set();
  const result = [];
  for (const candidate of candidates) {
    const key = normalizeTerm(candidate);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(candidate);
    if (result.length >= max) break;
  }
  return result;
}
