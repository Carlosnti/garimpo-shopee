// Versão 1.0.1
// Criado por Carlos Encarnação

import { APP_VERSION } from '../../shared/version.js';

const KEY = 'garimpo.credentials';

function clampPages(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 30;
  return Math.min(40, Math.max(1, Math.round(number)));
}

export function readCredentials() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '{}');
    const secret = String(parsed.secret || '');
    return {
      appId: String(parsed.appId || '').trim(),
      secret,
      maxPages: clampPages(parsed.maxPages),
      hasSecret: Boolean(secret),
      version: APP_VERSION,
    };
  } catch {
    return { appId: '', secret: '', maxPages: 30, hasSecret: false, version: APP_VERSION };
  }
}

export function saveCredentials(input) {
  const current = readCredentials();
  const typedSecret = String(input?.secret || '').trim();
  const secret = typedSecret && typedSecret !== '********' ? typedSecret : current.secret;
  const appId = String(input?.appId ?? current.appId).trim();
  if (!appId || !secret) {
    throw new Error('Informe o App ID e o Secret da Open API. Não use o login nem a senha da conta Shopee.');
  }
  const next = {
    appId,
    secret,
    maxPages: clampPages(input?.maxPages ?? current.maxPages),
  };
  localStorage.setItem(KEY, JSON.stringify(next));
  return {
    appId: next.appId,
    secret: next.secret,
    maxPages: next.maxPages,
    hasSecret: true,
    version: APP_VERSION,
  };
}

export function clearCredentials() {
  localStorage.removeItem(KEY);
  return { appId: '', secret: '', maxPages: 30, hasSecret: false, version: APP_VERSION };
}
