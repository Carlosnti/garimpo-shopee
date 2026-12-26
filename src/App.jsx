// Versão 1.0.5
// Criado por Carlos Encarnação

import { useEffect, useMemo, useRef, useState } from 'react';
import { APP_NAME } from '../shared/version.js';
import { mineProducts } from './api.js';
import { clearCredentials, readCredentials, saveCredentials } from './lib/credentials.js';
import { FavoritesView } from './components/FavoritesView.jsx';
import { OfferDialog } from './components/OfferDialog.jsx';
import { Results } from './components/Results.jsx';
import { SearchPanel } from './components/SearchPanel.jsx';
import { SettingsDialog } from './components/SettingsDialog.jsx';
import {
  useAffiliateCounts,
  useFavorites,
  useHideSaturated,
  useServerWake,
  useTheme,
  useToast,
} from './hooks.js';
import { forgetAllFilters } from './lib/filterStore.js';
import { useLinkActions } from './lib/useLinkActions.js';
import { MAX_OFFER_ITEMS, MODES } from './modes.js';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { favorites, toggleFavorite, clearFavorites } = useFavorites();
  const { toast, setToast } = useToast();
  const { counts: affiliateCounts, setCount: setAffiliateCount, clearCounts } = useAffiliateCounts();
  const { hideSaturated, setHideSaturated } = useHideSaturated();
  const { waking, ensureAwake } = useServerWake();
  const actions = useLinkActions({ setToast, affiliateCounts });
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [modeId, setModeId] = useState('commission');
  const [view, setView] = useState('search');
  const [config, setConfig] = useState(() => readCredentials());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [products, setProducts] = useState([]);
  const [analyzed, setAnalyzed] = useState(0);
  const [terms, setTerms] = useState([]);
  const [order, setOrder] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const abortRef = useRef(null);

  const mode = MODES[modeId];
  const favoriteIds = useMemo(() => new Set(favorites.map((item) => item.itemId)), [favorites]);
  const selectedIds = useMemo(() => new Set(selected.map((item) => item.itemId)), [selected]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const changeMode = (nextMode) => {
    abortRef.current?.abort();
    abortRef.current = null; // trocar de modo descarta a busca em andamento, sem mostrar resultado
    setModeId(nextMode);
    setView('search');
    setStatus('idle');
    setProducts([]);
    setSelected([]);
    setError('');
    setWarning('');
    setProgress(null);
    setPage(1);
  };

  const search = async (filters) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('loading');
    setError('');
    setWarning('');
    setProducts([]);
    setSelected([]);
    setProgress({ page: 1, maxPages: config?.maxPages || 30, analyzed: 0, found: 0 });
    setPage(1);
    if (window.matchMedia('(max-width: 799px)').matches) setFiltersOpen(false);
    try {
      await ensureAwake(controller.signal);
      if (controller.signal.aborted) throw Object.assign(new Error('Busca cancelada.'), { name: 'AbortError' });
      const result = await mineProducts(
        { mode: modeId, ...filters, maxPages: config?.maxPages },
        { signal: controller.signal, onProgress: setProgress },
      );
      if (abortRef.current !== controller) return;
      setProducts(result.products || []);
      setAnalyzed(result.analyzed || 0);
      setTerms(result.terms || []);
      setOrder(result.order || '');
      setWarning([
        result.cancelled ? 'Busca parada. Estes são os produtos encontrados até aqui.' : '',
        result.warning,
      ].filter(Boolean).join(' '));
      setStatus('done');
    } catch (searchError) {
      if (abortRef.current !== controller) return;
      if (searchError.name === 'AbortError') {
        setStatus('idle');
        setToast('Busca cancelada.');
        return;
      }
      setError(searchError.message);
      setStatus('error');
    }
  };

  const stopSearch = () => abortRef.current?.abort();

  const toggleSelected = (product) => {
    setSelected((current) => {
      const exists = current.some((item) => item.itemId === product.itemId);
      if (exists) return current.filter((item) => item.itemId !== product.itemId);
      if (current.length >= MAX_OFFER_ITEMS) {
        setToast(`Dá para levar até ${MAX_OFFER_ITEMS} produtos por mensagem.`);
        return current;
      }
      return [...current, product];
    });
  };

  const togglePage = (pageItems, shouldSelect) => {
    setSelected((current) => {
      const pageIds = new Set(pageItems.map((item) => item.itemId));
      const kept = current.filter((item) => !pageIds.has(item.itemId));
      if (!shouldSelect) return kept;
      const room = MAX_OFFER_ITEMS - kept.length;
      if (room <= 0) {
        setToast(`Dá para levar até ${MAX_OFFER_ITEMS} produtos por mensagem.`);
        return current;
      }
      return [...kept, ...pageItems.filter((item) => !selectedIds.has(item.itemId)).slice(0, room)];
    });
  };

  const saveSettings = (input) => {
    const next = saveCredentials(input);
    setConfig(next);
  };

  const eraseLocalData = () => {
    const next = clearCredentials();
    clearFavorites();
    clearCounts();
    forgetAllFilters();
    setConfig(next);
    setProducts([]);
    setSelected([]);
    setStatus('idle');
  };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <p className="kicker">Afiliado Shopee</p>
          <h1>{APP_NAME}</h1>
        </div>
        <div className="top-actions">
          <button type="button" className="button ghost" onClick={toggleTheme}>
            {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
          <button type="button" className={`button ghost ${view === 'favorites' ? 'is-active' : ''}`} onClick={() => setView(view === 'favorites' ? 'search' : 'favorites')}>
            Favoritos ({favorites.length})
          </button>
          <button type="button" className="button ghost" onClick={() => setSettingsOpen(true)}>
            Configurações
          </button>
        </div>
      </header>

      {waking && (
        <div className="status-banner is-warn wake-banner" role="status">
          <strong>Acordando o servidor</strong>
          <span>Aguarde um pouquinho. Na primeira vez do dia pode levar até 1 minuto.</span>
        </div>
      )}

      {view === 'search' ? (
        <main className="workspace">
          <div className="side">
            <div className="segmented" role="tablist" aria-label="Tipo de garimpo">
              {Object.values(MODES).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === modeId}
                  className={item.id === modeId ? 'is-active' : ''}
                  onClick={() => changeMode(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {!config?.hasSecret && (
              <div className="status-banner is-warn">
                O App ID não é o login da Shopee. Cole o App ID e o Secret da Open API de afiliados.
                <button type="button" className="text-button" onClick={() => setSettingsOpen(true)}>Abrir configurações</button>
              </div>
            )}
            <button
              type="button"
              className="button ghost filters-toggle"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              {filtersOpen ? 'Esconder filtros' : 'Mostrar filtros'}
            </button>
            <div className={`filters ${filtersOpen ? 'is-open' : 'is-closed'}`}>
              <SearchPanel
                mode={mode}
                loading={status === 'loading'}
                onSearch={search}
                onCancel={stopSearch}
              />
            </div>
          </div>
          <Results
            mode={mode}
            status={status}
            progress={progress}
            error={error}
            warning={warning}
            analyzed={analyzed}
            terms={terms}
            order={order}
            products={products}
            page={page}
            onPage={setPage}
            selectedIds={selectedIds}
            favoriteIds={favoriteIds}
            onToggleSelected={toggleSelected}
            onTogglePage={togglePage}
            onToggleFavorite={toggleFavorite}
            actions={actions}
            affiliateCounts={affiliateCounts}
            onAffiliateChange={setAffiliateCount}
            hideSaturated={hideSaturated}
            onHideSaturated={setHideSaturated}
          />
        </main>
      ) : (
        <main className="workspace single">
          <FavoritesView
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            actions={actions}
            affiliateCounts={affiliateCounts}
            onAffiliateChange={setAffiliateCount}
            onClear={clearFavorites}
          />
        </main>
      )}

      {modeId === 'clicks' && view === 'search' && (
        <div className="selection-bar">
          <span>{selected.length} selecionado(s)</span>
          <button
            type="button"
            className="button primary"
            disabled={selected.length === 0}
            onClick={() => setOfferOpen(true)}
          >
            Gerar links e ofertas
          </button>
        </div>
      )}

      <SettingsDialog
        open={settingsOpen}
        config={config}
        onClose={() => setSettingsOpen(false)}
        onSave={saveSettings}
        onClear={eraseLocalData}
      />
      <OfferDialog
        open={offerOpen}
        products={selected}
        onClose={() => setOfferOpen(false)}
        onToast={setToast}
      />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
