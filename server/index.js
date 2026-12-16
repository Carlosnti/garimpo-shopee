// Versão 1.0.1
// Criado por Carlos Encarnação

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isAllowedAffiliatePayload } from '../shared/shopeeApi.js';
import { APP_VERSION } from '../shared/version.js';
import { buildClient, watchClient } from './bundle.js';
import { rateLimit } from './limit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const publicDir = path.resolve(__dirname, '../public');
const SHOPEE_GRAPHQL = 'https://open-api.affiliate.shopee.com.br/graphql';
const AUTH_PATTERN = /^SHA256 Credential=\S+, Timestamp=\d{10}, Signature=[a-f0-9]{64}$/;
const IMAGE_HOST = /(^|\.)(susercontent\.com|shopee\.com\.br|shopeemobile\.com)$/i;

const app = express();
const production = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

function log(level, event, extra = {}) {
  console.log(JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event,
    ...extra,
  }));
}

function httpsUrl(raw, allowedHost) {
  let url;
  try {
    url = new URL(String(raw || ''));
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || !allowedHost.test(url.hostname)) return null;
  return url;
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, version: APP_VERSION });
});

app.post('/api/shopee', rateLimit(90), async (req, res) => {
  const payload = req.body?.payload;
  const authorization = String(req.body?.authorization || '');
  if (!isAllowedAffiliatePayload(payload) || !AUTH_PATTERN.test(authorization)) {
    res.status(400).json({ error: 'Consulta recusada.' });
    return;
  }

  try {
    const response = await fetch(SHOPEE_GRAPHQL, {
      method: 'POST',
      redirect: 'manual',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authorization,
      },
      body: payload,
      signal: AbortSignal.timeout(20000),
    });
    if (response.status >= 300 && response.status < 400) {
      res.status(502).json({ error: 'A Shopee redirecionou a consulta.' });
      return;
    }
    const body = await response.json().catch(() => null);
    if (!body) {
      res.status(502).json({ error: `A Shopee respondeu HTTP ${response.status} sem JSON.` });
      return;
    }
    log('info', 'shopee_proxy', {
      status: response.status,
      shopeeCode: body.errors?.[0]?.extensions?.code ?? null,
    });
    res.json({ status: response.status, body });
  } catch (error) {
    log('error', 'shopee_proxy_erro', { detail: error.name || 'erro' });
    res.status(502).json({ error: 'Não foi possível completar a consulta na Shopee.' });
  }
});

app.get('/api/image', rateLimit(120), async (req, res) => {
  const url = httpsUrl(req.query.url, IMAGE_HOST);
  if (!url) {
    res.status(400).json({ error: 'Só é permitido conteúdo HTTPS da Shopee.' });
    return;
  }
  try {
    const upstream = await fetch(url, {
      redirect: 'manual',
      headers: { Accept: 'image/*', 'User-Agent': 'Garimpo/1.0' },
      signal: AbortSignal.timeout(20000),
    });
    if (upstream.status >= 300 && upstream.status < 400) {
      res.status(502).json({ error: 'A imagem da Shopee redirecionou para fora do permitido.' });
      return;
    }
    if (!upstream.ok) {
      res.status(502).json({ error: 'Não foi possível baixar a foto do produto.' });
      return;
    }
    const type = upstream.headers.get('content-type') || 'image/jpeg';
    if (!type.startsWith('image/')) {
      res.status(502).json({ error: 'O arquivo recebido não é uma imagem.' });
      return;
    }
    const bytes = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.send(bytes);
  } catch (error) {
    log('error', 'imagem_erro', { detail: error.name || 'erro' });
    res.status(400).json({ error: 'Imagem recusada.' });
  }
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

app.use(express.static(distDir, { index: false }));
app.use(express.static(publicDir));
app.use((req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || (production ? '0.0.0.0' : '127.0.0.1');

if (production) await buildClient();
else await watchClient();

const server = app.listen(port, host, () => {
  log('info', 'servidor', { url: `http://${host}:${port}`, version: APP_VERSION });
});

server.on('error', (error) => {
  log('error', 'servidor_erro', { detail: error.message });
  process.exit(1);
});
