// extension/src/background.js (MV3 service worker)
const SERVER_BASE = 'http://127.0.0.1:3000';
const EXT_SECRET = 'my-secret';

console.log('✅ Background service worker started');
console.log('🔐 EXT_SECRET (loaded) =', EXT_SECRET);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function postWithRetry(path, body, opts = {}) {
  const retries = opts.retries ?? 2;
  const baseDelay = opts.baseDelay ?? 700;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      console.log(`➡️ fetch attempt ${attempt} -> ${path}`);
      const res = await fetch(`${SERVER_BASE}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-extension-secret': EXT_SECRET,
        },
        body: JSON.stringify(body),
      });
      let json = null;
      try { json = await res.json(); } catch (_) { json = null; }
      console.log('⬅️ fetch response', res.status, json);
      if (res.ok) return { ok: true, status: res.status, data: json };
      // handle rate limits
      if (res.status === 429) {
        const wait = baseDelay * Math.pow(2, attempt);
        console.warn('⚠️ Rate limited; waiting', wait);
        if (attempt < retries) { await sleep(wait); continue; }
        return { ok: false, status: res.status, error: json || { message: 'rate_limited' } };
      }
      return { ok: false, status: res.status, error: json || { message: `HTTP ${res.status}` } };
    } catch (err) {
      console.warn('⚠️ fetch error:', err.message || err);
      if (attempt < retries) { await sleep(baseDelay * Math.pow(2, attempt)); continue; }
      return { ok: false, status: 0, error: { message: err.message || String(err) } };
    }
  }
  return { ok: false, status: 0, error: { message: 'unknown' } };
}

// IMPORTANT: non-async listener that calls async handler and returns true
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📥 onMessage received', message);

  (async () => {
    try {
      if (!message || !message.action) {
        console.warn('⚠️ invalid message shape');
        sendResponse({ ok: false, error: 'invalid_message' });
        return;
      }

      if (message.action === 'generateEmail') {
        const payload = { prompt: message.prompt, language: message.language, tone: message.tone };
        const result = await postWithRetry('/api/generate', payload);
        if (!result.ok) sendResponse({ ok: false, status: result.status, error: result.error });
        else sendResponse({ ok: true, status: result.status, text: result.data?.text || '' });
        return;
      }

      if (message.action === 'proxy_translate') {
        const result = await postWithRetry('/api/translate', message.data || {});
        if (!result.ok) sendResponse({ ok: false, status: result.status, error: result.error });
        else sendResponse({ ok: true, status: result.status, translatedText: result.data?.translatedText || result.data?.translation || result.data?.text || '' });
        return;
      }

      if (message.action === 'proxy_proofread') {
        console.log('📩 proxy_proofread payload', message.data);
        const result = await postWithRetry('/api/proofread', message.data || {});
        if (!result.ok) {
          console.error('❌ proxy_proofread failed', result);
          sendResponse({ ok: false, status: result.status, error: result.error });
        } else {
          const body = result.data || {};
          const rewrite = body.rewrite || body.proofread || body.proofedText || body.text || '';
          sendResponse({ ok: true, status: result.status, rewrite, corrections: body.corrections || [] });
        }
        return;
      }

      // unknown action
      console.warn('⚠️ unknown action:', message.action);
      sendResponse({ ok: false, error: 'unknown_action' });
    } catch (err) {
      console.error('❌ background unexpected error', err);
      // ALWAYS call sendResponse in catch
      sendResponse({ ok: false, error: err?.message || String(err) });
    }
  })();

  // Returning true signals we will call sendResponse asynchronously.
  return true;
});
