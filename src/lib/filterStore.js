// Versão 1.0.0
// Criado por Carlos Encarnação

const PREFIX = 'garimpo.filters.';
const MODES = ['commission', 'clicks'];

/** Junta os filtros salvos com os padrões, para campo novo nunca ficar indefinido. */
export function loadFilters(modeId, defaults) {
  try {
    const saved = JSON.parse(localStorage.getItem(`${PREFIX}${modeId}`) || 'null');
    if (!saved || typeof saved !== 'object') return defaults;
    return { ...defaults, ...saved };
  } catch {
    return defaults;
  }
}

export function saveFilters(modeId, filters) {
  try {
    localStorage.setItem(`${PREFIX}${modeId}`, JSON.stringify(filters));
  } catch {
    // Sem espaço ou navegador privado: a busca segue sem lembrar os filtros.
  }
}

export function forgetFilters(modeId) {
  localStorage.removeItem(`${PREFIX}${modeId}`);
}

export function forgetAllFilters() {
  MODES.forEach(forgetFilters);
}
