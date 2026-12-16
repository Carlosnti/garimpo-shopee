// Versão 1.0.1
// Criado por Carlos Encarnação

import { useEffect, useMemo, useState } from 'react';
import { variantsFor } from '../../shared/keywords.js';

export function SearchPanel({ mode, loading, onSearch, onCancel }) {
  const [filters, setFilters] = useState(mode.defaultFilters);
  const preview = useMemo(
    () => variantsFor(filters.keyword, { enabled: filters.variants, extra: filters.extra }).filter(Boolean),
    [filters.keyword, filters.variants, filters.extra],
  );

  useEffect(() => {
    setFilters(mode.defaultFilters);
  }, [mode]);

  const update = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
  };

  const applyPreset = (preset) => {
    setFilters((current) => ({
      ...current,
      minCommission: preset.minCommission,
      maxPrice: preset.maxPrice,
      minSales: preset.minSales,
      sort: preset.sort,
    }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSearch({
      keyword: filters.keyword.trim(),
      variants: Boolean(filters.variants),
      extra: filters.extra.trim(),
      minCommission: Number(filters.minCommission) || 0,
      maxPrice: Number(filters.maxPrice) || 0,
      minSales: Number(filters.minSales) || 0,
      sort: filters.sort,
    });
  };

  return (
    <form className="panel" onSubmit={submit}>
      <div className="panel-copy">
        <h2>{mode.title}</h2>
        <p>{mode.description}</p>
      </div>

      <div className="preset-row">
        {mode.presets.map((preset) => (
          <button key={preset.id} type="button" className="chip" onClick={() => applyPreset(preset)}>
            {preset.label}
          </button>
        ))}
      </div>

      <label>
        Palavra-chave
        <input
          value={filters.keyword}
          onChange={(event) => update('keyword', event.target.value)}
          placeholder="Ex.: vestido plus size. Pode ficar vazio."
          maxLength={80}
        />
      </label>

      {filters.keyword.trim() && (
        <div className="variants">
          <label className="check-row">
            <input
              type="checkbox"
              checked={Boolean(filters.variants)}
              onChange={(event) => update('variants', event.target.checked)}
            />
            <span>Buscar variações do nome (ex.: Airfyer, Air fryer)</span>
          </label>
          {filters.variants && (
            <>
              <label>
                Variações extras, separadas por vírgula
                <input
                  value={filters.extra}
                  onChange={(event) => update('extra', event.target.value)}
                  placeholder="Ex.: jarra eletrica, aquecedor de agua"
                  maxLength={120}
                />
              </label>
              {preview.length > 1 && (
                <p className="hint">Vai buscar: {preview.join(' · ')}</p>
              )}
            </>
          )}
        </div>
      )}

      <div className="field-grid">
        {mode.showCommission && (
          <label>
            Comissão mínima (%)
            <input
              type="number"
              min="0"
              max="90"
              step="0.5"
              value={filters.minCommission}
              onChange={(event) => update('minCommission', event.target.value)}
            />
          </label>
        )}
        <label>
          Preço máximo (R$)
          <input
            type="number"
            min="0"
            step="1"
            value={filters.maxPrice}
            onChange={(event) => update('maxPrice', event.target.value)}
          />
        </label>
        <label>
          Vendas mínimas
          <input
            type="number"
            min="0"
            step="1"
            value={filters.minSales}
            onChange={(event) => update('minSales', event.target.value)}
          />
        </label>
      </div>
      <p className="hint">{mode.salesHint}</p>

      <label>
        Ordenar por
        <select value={filters.sort} onChange={(event) => update('sort', event.target.value)}>
          {mode.sorts.map((option) => (
            <option key={option.id} value={option.id}>{option.label}</option>
          ))}
        </select>
      </label>

      <div className="action-row">
        <button type="submit" className="button primary" disabled={loading}>
          {loading ? 'Buscando...' : 'Buscar produtos'}
        </button>
        {loading && (
          <button type="button" className="button ghost" onClick={onCancel}>
            Parar busca
          </button>
        )}
      </div>
    </form>
  );
}
