// Express 4 does not catch errors thrown in async route handlers. Route them to next(err).
import Layer from 'express/lib/router/layer.js';

const orig = Layer.prototype.handle_request;
Layer.prototype.handle_request = function handle(req, res, next) {
  const fn = this.handle;
  if (fn.length > 3) return orig.call(this, req, res, next);
  try {
    const r = fn(req, res, next);
    if (r && typeof r.catch === 'function') r.catch(next);
  } catch (err) {
    next(err);
  }
};
