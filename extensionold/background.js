// background.js (ESM)
chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  if (msg.action === 'proxy_generate') {
    fetch('https://your-server.example.com/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg.data)
    })
      .then(r => r.json())
      .then(json => respond({ ok: true, ...json }))
      .catch(err => respond({ ok: false, error: err.message }));
    return true; // indicate async respond
  }
  if (msg.action === 'proxy_translate') {
    // similar proxy to /api/translate
  }
  // add other proxy handlers
});
