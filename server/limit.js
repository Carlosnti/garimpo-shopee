// Versão 1.0.1
// Criado por Carlos Encarnação

const buckets = new Map();

export function rateLimit(limit) {
  return (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'local';
    const now = Date.now();
    const bucket = buckets.get(ip) || { count: 0, start: now };
    if (now - bucket.start > 60000) {
      bucket.count = 0;
      bucket.start = now;
    }
    bucket.count += 1;
    buckets.set(ip, bucket);
    if (bucket.count > limit) {
      res.status(429).json({ error: 'Muitas consultas neste minuto. Aguarde um pouco.' });
      return;
    }
    next();
  };
}
