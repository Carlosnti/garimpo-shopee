// Versão 1.0.1
// Criado por Carlos Encarnação

import { useEffect, useState } from 'react';
import { APP_NAME, APP_VERSION } from '../../shared/version.js';

export function SettingsDialog({ open, config, onClose, onSave, onClear }) {
  const [appId, setAppId] = useState('');
  const [secret, setSecret] = useState('');
  const [maxPages, setMaxPages] = useState(30);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAppId(config?.appId || '');
    setSecret('');
    setMaxPages(config?.maxPages || 30);
    setMessage('');
    setError('');
    setConfirmClear(false);
  }, [open, config]);

  if (!open) return null;

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await onSave({ appId, secret, maxPages: Number(maxPages) });
      setSecret('');
      setMessage('Chaves salvas só neste navegador.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const clear = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    await onClear();
    setConfirmClear(false);
    setMessage('Dados locais apagados.');
  };

  return (
    <div className="overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <h2 id="settings-title">Configurações</h2>
          <button type="button" className="button ghost small" onClick={onClose}>Fechar</button>
        </div>

        <form onSubmit={save} className="stack">
          <label>
            App ID
            <input value={appId} onChange={(event) => setAppId(event.target.value)} autoComplete="off" required />
          </label>
          <label>
            Secret
            <input
              type="password"
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
              placeholder={config?.hasSecret ? 'Deixe em branco para manter o atual' : 'Cole o secret da Shopee'}
              autoComplete="new-password"
              required={!config?.hasSecret}
            />
          </label>
          <label>
            Páginas varridas por busca
            <input
              type="number"
              min="1"
              max="40"
              value={maxPages}
              onChange={(event) => setMaxPages(event.target.value)}
            />
          </label>
          <p className="hint">
            App ID e Secret vêm da Open API de afiliados. Não são o e-mail, o usuário nem a senha da sua conta Shopee.
            Eles ficam só neste navegador. O servidor recebe a consulta já assinada e não grava o Secret.
          </p>
          <button type="submit" className="button primary" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar neste navegador'}
          </button>
        </form>

        {message && <p className="hint good">{message}</p>}
        {error && <p className="hint bad">{error}</p>}

        <section className="about">
          <h3>Sobre o {APP_NAME}</h3>
          <p>Versão {config?.version || APP_VERSION}</p>
          <p>
            Não há conta neste app. Cada afiliado cola as próprias chaves. Os links gerados saem na conta de quem salvou o App ID.
          </p>
          <p>
            Peça as chaves em affiliate.shopee.com.br/open_api, na Central de Ajuda, cenário “Quero ativar a API”.
            A Shopee envia o App ID e o Secret por e-mail. A busca segue em HTTPS.
          </p>
          <button type="button" className="button danger" onClick={clear}>
            {confirmClear ? 'Confirmar exclusão dos dados' : 'Excluir dados locais'}
          </button>
        </section>
      </div>
    </div>
  );
}
