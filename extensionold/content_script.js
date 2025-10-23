// content_script.js - minimal, robust injection for Gmail compose windows
(function () {
  const TOOL_ID = 'ml-email-assist-toolbar';

  // Helpers:
  function createToolbar() {
    if (document.getElementById(TOOL_ID)) return;
    const toolbar = document.createElement('div');
    toolbar.id = TOOL_ID;
    toolbar.style = `
      display:flex;
      gap:6px;
      align-items:center;
      padding:6px;
      border-radius:8px;
      background:#fff;
      box-shadow:0 2px 8px rgba(0,0,0,0.12);
      font-family:Arial, sans-serif;
      z-index:99999;
    `;
    toolbar.innerHTML = `
      <select id="ml-lang" title="Target language">
        <option value="">Auto-detect</option>
        <option value="en">English</option>
        <option value="es">Spanish</option>
        <option value="fr">French</option>
        <option value="de">German</option>
        <option value="ja">Japanese</option>
        <option value="hi">Hindi</option>
      </select>
      <select id="ml-tone" title="Tone">
        <option value="professional">Professional</option>
        <option value="friendly">Friendly</option>
        <option value="concise">Concise</option>
        <option value="formal">Formal</option>
      </select>
      <button id="ml-proofread">Proofread</button>
      <button id="ml-translate">Translate</button>
      <button id="ml-rewrite">Rewrite</button>
      <button id="ml-etiquette">Etiquette Tips</button>
    `;
    document.body.appendChild(toolbar);

    // Hook up events:
    toolbar.querySelector('#ml-proofread').addEventListener('click', () => runAction('proofread'));
    toolbar.querySelector('#ml-translate').addEventListener('click', () => runAction('translate'));
    toolbar.querySelector('#ml-rewrite').addEventListener('click', () => runAction('writer'));
    toolbar.querySelector('#ml-etiquette').addEventListener('click', () => runAction('etiquette'));
  }

  // Detect Gmail compose text area robustly
  function findComposeBody() {
    // Gmail compose body typically contains aria-label="Message Body" and contenteditable="true"
    return document.querySelector('div[aria-label="Message Body"][contenteditable="true"], div[role="textbox"][contenteditable="true"]');
  }

  // Position toolbar above the compose area
  function positionToolbar(composeNode) {
    const toolbar = document.getElementById(TOOL_ID);
    if (!toolbar || !composeNode) return;
    const rect = composeNode.getBoundingClientRect();
    toolbar.style.position = 'absolute';
    toolbar.style.left = (rect.left + window.scrollX) + 'px';
    toolbar.style.top = (rect.top + window.scrollY - toolbar.offsetHeight - 8) + 'px';
  }

  // Get currently selected or whole compose text
  function getComposeText(composeNode) {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) return selection.toString();
    return composeNode.innerText || '';
  }

  // Insert replacement text (replace selection if present; else replace whole body)
  function insertText(composeNode, newText) {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && selection.toString().trim().length > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(newText));
    } else {
      // Replace entire body content (safe approach: replace innerText)
      composeNode.innerText = newText;
    }
  }

  // Send to background to call server
  function runAction(action) {
    const compose = findComposeBody();
    if (!compose) {
      alert('Compose box not found. Click into a compose window first.');
      return;
    }
    const text = getComposeText(compose);
    const language = document.getElementById('ml-lang').value;
    const tone = document.getElementById('ml-tone').value;
    // show a quick loading overlay
    const oldBtn = document.getElementById('ml-' + action);
    const orig = oldBtn.innerText;
    oldBtn.innerText = '…';

    chrome.runtime.sendMessage({
      type: 'REQUEST_API',
      api: action,
      payload: { text, language, tone }
    }, (response) => {
      oldBtn.innerText = orig;
      if (!response || !response.ok) {
        alert('API error: ' + (response?.err || 'unknown'));
        return;
      }
      const out = response.data?.output || response.data;
      insertText(compose, out);
    });
  }

  // Observe DOM to attach toolbar when compose window appears
  const observer = new MutationObserver(() => {
    const compose = findComposeBody();
    if (compose) {
      createToolbar();
      positionToolbar(compose);
      // reposition when the window is scrolled/resized or mailbox changes
      window.addEventListener('scroll', () => positionToolbar(compose));
      window.addEventListener('resize', () => positionToolbar(compose));
    }
  });

  observer.observe(document, { childList: true, subtree: true });

  // initial run
  setTimeout(() => {
    const compose = findComposeBody();
    if (compose) {
      createToolbar();
      positionToolbar(compose);
    }
  }, 2000);
})();

async function ensureWriterAvailable(toolbar) {
  const status = toolbar.querySelector('.mma-status');
  status.style.display='inline';
  status.textContent = 'Checking writer model...';
  const avail = await Writer.availability();
  if (avail !== 'available') {
    status.textContent = 'Downloading model... (may take a moment)';
    // assume Writer.create will download; await it
    await Writer.create({tone:'neutral'});
    // if API provides progress events, hook them instead of waiting
  }
  status.textContent = 'Model ready';
}

