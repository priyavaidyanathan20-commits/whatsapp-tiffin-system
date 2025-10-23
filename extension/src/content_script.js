// src/content_script.js (simplified generate handler)
function getComposeBodyFromBtn(btn) {
  const dialog = btn.closest('div[role="dialog"]') || document.body;
  // common Gmail selectors
  return dialog.querySelector('div[aria-label="Message Body"], div[role="textbox"], div[contenteditable="true"]');
}

async function onGenerateClick(e) {
  const btn = e.currentTarget;
  const bodyEl = getComposeBodyFromBtn(btn);
  const statusEl = btn.parentElement.querySelector('.mma-status');
  if (statusEl) statusEl.textContent = 'Generating...';

  // Example prompt or selection
  const prompt = window.getSelection().toString() || 'Write a concise professional follow-up email.';

  // 1) Try built-in Writer (if available)
  try {
    if (window.Writer && typeof Writer.availability === 'function') {
      const avail = await Writer.availability();
      if (avail === 'available') {
        const writer = await Writer.create({ tone: 'formal', language: 'en' });
        // non-streaming example:
        const out = await writer.write(prompt);
        if (bodyEl) bodyEl.innerText = out;
        if (statusEl) statusEl.textContent = 'Done (built-in)';
        return;
      }
    }
  } catch (err) {
    console.warn('Built-in writer failed:', err);
    // fallthrough to proxy
  }

  // 2) Fallback: ask background to proxy to your server
  chrome.runtime.sendMessage({ action: 'proxy_generate', data: { prompt, tone: 'formal' } }, (res) => {
    if (!res) {
      if (statusEl) statusEl.textContent = 'No response from background';
      return;
    }
    if (res.ok && res.text) {
      if (bodyEl) bodyEl.innerText = res.text;
      if (statusEl) statusEl.textContent = 'Done (server)';
    } else {
      if (statusEl) statusEl.textContent = `Error: ${res.error || res.status || 'unknown'}`;
      console.error('proxy_generate failed', res);
      alert('Generate failed: ' + (res.error || 'see console'));
    }
  });
}

// Hook this handler to your toolbar 'Generate' button
// example: document.querySelector('.mma-gen').addEventListener('click', onGenerateClick);
