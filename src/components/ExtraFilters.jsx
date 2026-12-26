// Versão 1.0.0
// Criado por Carlos Encarnação

import { CATEGORIES } from '../../shared/categories.js';

// Campos decimais usam texto com teclado numérico: o celular brasileiro digita "4,8" com vírgula.
function DecimalInput({ value, onChange, placeholder }) {
  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
    />
  );
}

export function CategoryField({ filters, update, hasKeyword }) {
  return (
    <label>
      Categoria
      <select value={filters.category} onChange={(event) => update('category', event.target.value)}>
        {CATEGORIES.map((category) => (
          <option key={category.id} value={category.id}>{category.label}</option>
        ))}
      </select>
      {hasKeyword && <span className="hint">A palavra-chave tem prioridade sobre a categoria.</span>}
    </label>
  );
}

export function RatingFields({ filters, update }) {
  return (
    <div className="stack">
      <label>
        Nota mínima (de 0 a 5)
        <DecimalInput
          value={filters.minRating}
          onChange={(value) => update('minRating', value)}
          placeholder="Ex.: 4,8"
        />
      </label>
      {Number(String(filters.minRating).replace(',', '.')) > 0 && (
        <label className="check-row">
          <input
            type="checkbox"
            checked={Boolean(filters.includeUnrated)}
            onChange={(event) => update('includeUnrated', event.target.checked)}
          />
          <span>Incluir produto ainda sem avaliação</span>
        </label>
      )}
    </div>
  );
}

export function CommissionValueFields({ filters, update }) {
  return (
    <div className="stack">
      <div className="field-grid">
        <label>
          Comissão de (R$)
          <DecimalInput
            value={filters.minCommissionValue}
            onChange={(value) => update('minCommissionValue', value)}
            placeholder="Ex.: 10"
          />
        </label>
        <label>
          Comissão até (R$)
          <DecimalInput
            value={filters.maxCommissionValue}
            onChange={(value) => update('maxCommissionValue', value)}
            placeholder="Sem limite"
          />
        </label>
      </div>
      <p className="hint">Vale junto com a comissão em %: o produto precisa passar nos dois. Para usar só reais, zere a porcentagem.</p>
    </div>
  );
}
