// Versão 1.1.0
// Criado por Carlos Encarnação

import { useEffect, useMemo, useState } from 'react';
import { variantsFor } from '../../shared/keywords.js';
import { parseDecimal } from '../../shared/product.js';
import { forgetFilters, loadFilters, saveFilters } from '../lib/filterStore.js';
import { CategoryField, CommissionValueFields, RatingFields } from './ExtraFilters.jsx';

function buildRequest(filters) {
  return {
    keyword: filters.keyword.trim(),
    variants: Boolean(filters.variants),
    extra: filters.extra.trim(),
    category: filters.category,
    minCommission: Number(filters.minCommission) || 0,
    minCommissionValue: parseDecimal(filters.minCommissionValue),
    maxCommissionValue: parseDecimal(filters.maxCommissionValue),
    maxPrice: Number(filters.maxPrice) || 0,
    minSales: Number(filters.minSales) || 0,
    minRating: Math.min(5, parseDecimal(filters.minRating)),
    includeUnrated: Boolean(filters.includeUnrated),
    sort: filters.sort,
  };
}

export function SearchPanel({ mode, loading, onSearch, onCancel }) {
  const [filters, setFilters] = useState(() => loadFilters(mode.id, mode.defaultFilters));
  const preview = useMemo(
    () => variantsFor(filters.keyword, { enabled: filters.variants, extra: filters.extra }).filter(Boolean),
    [filters.keyword, filters.variants, filters.extra],
  );

  useEffect(() => {
    setFilters(loadFilters(mode.id, mode.defaultFilters));
  }, [mode]);

  const update = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
  };

  const applyPreset = (preset) => {
    setFilters((current) => ({
      ...current,
      minCommission: preset.minCommission,
      minCommissionValue: preset.minCommissionValue ?? '',
      maxCommissionValue: preset.maxCommissionValue ?? '',
      maxPrice: preset.maxPrice,
      minSales: preset.minSales,
      sort: preset.sort,
    }));
  };

  const restoreDefaults = () => {
    forgetFilters(mode.id);
    setFilters(mode.defaultFilters);
  };

  const submit = (event) => {
    event.preventDefault();
    saveFilters(mode.id, filters);
    onSearch(buildRequest(filters));
  };

  const hasKeyword = Boolean(filters.keyword.trim());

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

      <CategoryField filters={filters} update={update} hasKeyword={hasKeyword} />

      <label>
        Palavra-chave
        <input
          value={filters.keyword}
          onChange={(event) => update('keyword', event.target.value)}
          placeholder="Ex.: vestido plus size. Pode ficar vazio."
          maxLength={80}
        />
      </label>

      {hasKeyword && (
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
              inputMode="decimal"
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
            inputMode="decimal"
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
            inputMode="numeric"
            min="0"
            step="1"
            value={filters.minSales}
            onChange={(event) => update('minSales', event.target.value)}
          />
        </label>
      </div>
      <p className="hint">{mode.salesHint}</p>

      {mode.showCommission && <CommissionValueFields filters={filters} update={update} />}
      <RatingFields filters={filters} update={update} />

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
        {!loading && (
          <button type="button" className="text-button" onClick={restoreDefaults}>
            Restaurar padrão
          </button>
        )}
      </div>
      <p className="hint">Os filtros ficam salvos neste aparelho para a próxima busca.</p>
    </form>
  );
}
