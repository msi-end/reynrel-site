// Small in-memory rate limiter (single process).
export function rateLimiter({ windowMs, max }) {
  const hits = new Map();
  return function tooMany(key) {
    const t = Date.now();
    const e = hits.get(key);
    if (!e || e.reset < t) {
      hits.set(key, { n: 1, reset: t + windowMs });
      if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < t) hits.delete(k);
      return false;
    }
    return ++e.n > max;
  };
}
