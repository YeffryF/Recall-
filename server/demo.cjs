// Only mounted by the local Vite demo. No database or account required.
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const ai = require('./routes/ai.routes');

module.exports = function demoApi(keys) {
  const app = express();
  app.locals.geminiKey = keys.GEMINI_API_KEY;
  app.locals.groqKey = keys.GROQ_API_KEY;
  app.use((req, res, next) => {
    const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
    if (!local || req.headers.host !== 'localhost:5174' ||
        req.headers.origin !== 'http://localhost:5174' || req.method !== 'POST') {
      return res.sendStatus(403);
    }
    const enabled = req.path === '/transcribe' ? app.locals.groqKey : app.locals.geminiKey;
    if (!enabled) return res.sendStatus(503);
    next();
  });
  app.use(rateLimit({ windowMs: 60000, limit: 15 }));
  app.use(express.json({ limit: '64kb' }), ai);
  app.use((error, req, res, next) => {
    // Never forward provider errors or credentials to the browser.
    res.status(error.status === 429 ? 429 : 502).json({ error: 'AI request failed' });
  });
  return app;
};
