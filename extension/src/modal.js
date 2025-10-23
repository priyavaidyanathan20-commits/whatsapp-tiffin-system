// modal.js (inside iframe)
document.addEventListener('DOMContentLoaded', () => {
  const emailBody = document.getElementById('emailBody');
  const statusMsg = document.getElementById('statusMsg');
  const proofreadBtns = document.querySelectorAll('[data-proofread]');
  const closeBtn = document.getElementById('close-btn');

  // helper
  function setStatus(text, timeout = 3000) {
    statusMsg.textContent = text;
    if (timeout) setTimeout(() => { statusMsg.textContent = ''; }, timeout);
  }

  // send proofread request to parent (content.js will proxy to background -> server)
  proofreadBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-proofread') || 'en';
      const text = emailBody.innerText || '';

      if (!text.trim()) {
        setStatus('Please enter email text to proofread.', 4000);
        return;
      }

      btn.disabled = true;
      const prev = btn.innerText;
      btn.innerText = 'Proofreading…';

      // postMessage to parent
      window.parent.postMessage({ type: 'PROOFREAD_REQUEST', payload: { lang, text } }, '*');
    });
  });

  // receive response from parent
  window.addEventListener('message', (ev) => {
    const m = ev.data || {};
    if (m.type === 'PROOFREAD_RESPONSE') {
      const { payload, error } = m;
      // find which button to reenble by matching language or just enable all
      document.querySelectorAll('[data-proofread]').forEach(b => b.disabled = false);
      document.querySelectorAll('[data-proofread]').forEach(b => { if (b.innerText.includes('Proofreading')) b.innerText = b.datasetProof || b.innerText.replace('Proofreading…', b.datasetProof || 'Proofread'); });

      if (error) {
        setStatus('Proofread failed. Try again.');
        return;
      }
      // expected payload: { result: 'corrected text' }
      if (payload && payload.result) {
        emailBody.innerText = payload.result;
        // small highlight
        try { emailBody.animate([{ background: '#fff8dc' }, { background: '' }], { duration: 400 }); } catch(e){}
        setStatus('Proofread complete', 2000);
      } else {
        setStatus('No result returned from server.');
      }
    }
  });

  // Close button (hide iframe by messaging parent)
  closeBtn.addEventListener('click', () => {
    window.parent.postMessage({ type: 'IFRAME_CLOSE' }, '*');
  });

  // Provide small hook so parent can request layout enforcement
  const ro = new ResizeObserver(() => {
    window.parent.postMessage({ type: 'ENSURE_LAYOUT' }, '*');
  });
  ro.observe(document.documentElement);
});
