// src/content.js
// Injected content script for Gmail: modal UI + language & tone selectors
console.log("📬 Gmail content script loaded (modal UI).");

const MODAL_ID = "mma-ai-modal-v1";
const BUTTON_ID = "mma-generate-button-v1";

const LANGUAGES = [
  { v: "en", label: "English" },
  { v: "es", label: "Español" },
  { v: "fr", label: "Français" },
  { v: "hi", label: "हिन्दी" },
  { v: "de", label: "Deutsch" },
  { v: "zh", label: "中文" }
];

const TONES = [
  { v: "formal", label: "Formal" },
  { v: "friendly", label: "Friendly" },
  { v: "concise", label: "Concise" },
  { v: "enthusiastic", label: "Enthusiastic" }
];

// ------------------ UI helpers ------------------
function createModal() {
  if (document.getElementById(MODAL_ID)) return document.getElementById(MODAL_ID);

  const modal = document.createElement("div");
  modal.id = MODAL_ID;
  modal.style.cssText = `
    position: fixed;
    bottom: 110px;
    right: 28px;
    width: 360px;
    background: white;
    border-radius: 10px;
    box-shadow: 0 6px 24px rgba(0,0,0,0.25);
    z-index: 2147483647;
    font-family: Arial, sans-serif;
    color: #202124;
    padding: 12px;
  `;

  modal.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <strong style="font-size:14px">✨ AI Email Assistant</strong>
      <button id="${MODAL_ID}-close" style="background:none;border:none;font-size:16px;cursor:pointer">✕</button>
    </div>

    <textarea id="${MODAL_ID}-prompt" placeholder="Describe the email you want (purpose, recipient, context)..." style="width:100%;height:96px;border:1px solid #e0e0e0;border-radius:6px;padding:8px;resize:vertical;font-size:13px"></textarea>

    <div style="display:flex;gap:8px;margin-top:8px;align-items:center">
      <label style="font-size:12px">Language</label>
      <select id="${MODAL_ID}-lang" style="flex:1;padding:6px;border-radius:6px;border:1px solid #e0e0e0">
        ${LANGUAGES.map(l => `<option value="${l.v}">${l.label}</option>`).join("")}
      </select>
      <label style="font-size:12px">Tone</label>
      <select id="${MODAL_ID}-tone" style="flex:1;padding:6px;border-radius:6px;border:1px solid #e0e0e0">
        ${TONES.map(t => `<option value="${t.v}">${t.label}</option>`).join("")}
      </select>
    </div>

    <div style="display:flex;gap:8px;margin-top:10px;align-items:center;">
      <button id="${MODAL_ID}-generate" style="flex:1;padding:8px;background:#1a73e8;color:white;border:none;border-radius:8px;cursor:pointer">Generate</button>
      <button id="${MODAL_ID}-insert" style="flex:1;padding:8px;background:#f1f3f4;color:#202124;border:none;border-radius:8px;cursor:pointer">Insert</button>
    </div>

    <div id="${MODAL_ID}-status" style="margin-top:8px;font-size:12px;color:#5f6368;min-height:20px"></div>
  `;

  document.body.appendChild(modal);

  // close handler
  modal.querySelector(`#${MODAL_ID}-close`).addEventListener("click", () => modal.remove());

  // generate handler
  modal.querySelector(`#${MODAL_ID}-generate`).addEventListener("click", onGenerateClicked);

  // insert handler (insert last result into compose)
  modal.querySelector(`#${MODAL_ID}-insert`).addEventListener("click", () => {
    const last = modal.getAttribute("data-last-text");
    if (!last) {
      showStatus("No generated text yet. Click Generate first.", true);
      return;
    }
    const compose = findComposeBox();
    if (!compose) {
      showStatus("Compose box not found. Open a compose window first.", true);
      return;
    }
    insertGeneratedText(compose, last);
    showStatus("Inserted into compose.", false);
  });

// inside createModal() after existing Generate/Insert handlers:
// add Translate and Proofread inputs and handlers

// append under the preview or status area:
const extraRow = document.createElement('div');
extraRow.style.marginTop = '8px';
extraRow.innerHTML = `
  <div style="display:flex;gap:8px;align-items:center;">
    <input id="${MODAL_ID}-target" placeholder="Translate to (e.g. es, fr, hi)" style="flex:1;padding:6px;border:1px solid #e0e0e0;border-radius:6px"/>
    <button id="${MODAL_ID}-translate" style="padding:6px 10px;border-radius:6px;background:#03a9f4;color:white;border:none;cursor:pointer">Translate</button>
    <button id="${MODAL_ID}-proofread" style="padding:6px 10px;border-radius:6px;background:#4caf50;color:white;border:none;cursor:pointer">Proofread</button>
  </div>
`;
modal.appendChild(extraRow);

modal.querySelector(`#${MODAL_ID}-translate`).addEventListener('click', () => {
  const targetLang = modal.querySelector(`#${MODAL_ID}-target`).value.trim();
  const last = modal.getAttribute('data-last-text') || '';
  if (!last) { showStatus('No text to translate. Generate first.', true); return; }
  if (!targetLang) { showStatus('Enter target language code (e.g. fr).', true); return; }

  showStatus('Translating…');
  chrome.runtime.sendMessage({ action: 'proxy_translate', data: { text: last, targetLang } }, (res) => {
    if (!res || !res.translatedText) {
      showStatus('Translate failed. Check background logs.', true); return;
    }
    modal.setAttribute('data-last-text', res.translatedText);
    // show preview
    const preview = modal.querySelector(`#${MODAL_ID}-preview`);
    if (preview) preview.innerHTML = res.translatedText.replace(/\n/g,'<br>');
    showStatus('Translated — click Insert to insert the translation.');
  });
});

modal.querySelector(`#${MODAL_ID}-proofread`).addEventListener('click', () => {
  const last = modal.getAttribute('data-last-text') || '';
  if (!last) { showStatus('No text to proofread. Generate first.', true); return; }
  showStatus('Proofreading…');
  chrome.runtime.sendMessage({ action: 'proxy_proofread', data: { text: last } }, (res) => {
    if (!res || !res.rewrite) { showStatus('Proofread failed. Check background logs.', true); return; }
    modal.setAttribute('data-last-text', res.rewrite);
    const preview = modal.querySelector(`#${MODAL_ID}-preview`);
    if (preview) preview.innerHTML = res.rewrite.replace(/\n/g,'<br>');
    showStatus('Proofread — click Insert to insert the corrected text.');
  });
});


  return modal;
}

function showStatus(msg, isError = false) {
  const modal = document.getElementById(MODAL_ID);
  if (!modal) return;
  const status = modal.querySelector(`#${MODAL_ID}-status`);
  if (!status) return;
  status.style.color = isError ? "#b00020" : "#5f6368";
  status.textContent = msg;
}

function setLoading(isLoading) {
  const modal = document.getElementById(MODAL_ID);
  if (!modal) return;
  const gen = modal.querySelector(`#${MODAL_ID}-generate`);
  if (!gen) return;
  gen.disabled = isLoading;
  gen.textContent = isLoading ? "Generating…" : "Generate";
}

// ------------------ Compose box helpers ------------------
function findComposeBox() {
  // common Gmail editable selectors
  let el = document.querySelector('[role="textbox"][aria-label="Message Body"]');
  if (el) return el;

  // Gmail sometimes uses different labels; check contenteditable textbox
  el = document.querySelector('div[role="textbox"][contenteditable="true"]');
  if (el) return el;

  // fallback: any contenteditable in compose area
  const composeRoot = document.querySelector('.AD'); // Gmail compose area wrapper common class
  if (composeRoot) {
    const editable = composeRoot.querySelector('[contenteditable="true"]');
    if (editable) return editable;
  }

  // last resort: first contenteditable on page
  return document.querySelector('[contenteditable="true"]');
}

function insertGeneratedText(composeBox, text) {
  try {
    if (!composeBox) return;
    // prefer contentEditable insertion
    composeBox.focus();
    if (document.execCommand) {
      document.execCommand("insertText", false, text);
    } else {
      // fallback: append a text node
      const tn = document.createTextNode("\n\n" + text);
      composeBox.appendChild(tn);
    }
    // dispatch input event so Gmail notices change
    composeBox.dispatchEvent(new Event("input", { bubbles: true }));
    console.log("✉️ Inserted generated text into compose box");
  } catch (err) {
    console.error("Insertion failed:", err);
    alert("Generated text:\n\n" + text);
  }
}

// ------------------ Generate flow ------------------
async function onGenerateClicked() {
  const modal = createModal();
  const promptEl = modal.querySelector(`#${MODAL_ID}-prompt`);
  const lang = modal.querySelector(`#${MODAL_ID}-lang`).value;
  const tone = modal.querySelector(`#${MODAL_ID}-tone`).value;
  const userPrompt = (promptEl.value || "").trim();

  if (!userPrompt) {
    showStatus("Please enter a short description for the email.", true);
    return;
  }

  showStatus("Sending to AI…");
  setLoading(true);

  // send to background (background performs the fetch to localhost)
  try {
    chrome.runtime.sendMessage(
      { action: "generateEmail", prompt: userPrompt, language: lang, tone },
      (response) => {
        setLoading(false);
        if (!response) {
          showStatus("No response from background. Check extension service worker console.", true);
          return;
        }
        if (response.ok === false || response.status >= 400) {
          const err = response.error || JSON.stringify(response);
          showStatus("Error: " + (err.message || err), true);
          console.error("AI generation error:", response);
          return;
        }

        const text = (response.text || "").trim();
        if (!text) {
          showStatus("AI returned empty text.", true);
          return;
        }

        // save last text to modal for Insert button
        modal.setAttribute("data-last-text", text);
        showStatus("Generated — click Insert to place into compose, or edit below.");
        // optionally show a quick preview under the status
        const preview = document.createElement("div");
        preview.style.marginTop = "8px";
        preview.style.maxHeight = "160px";
        preview.style.overflow = "auto";
        preview.style.padding = "8px";
        preview.style.border = "1px dashed #e0e0e0";
        preview.style.fontSize = "13px";
        preview.innerHTML = text.replace(/\n/g, "<br>");
        // remove previous preview if exists
        const old = modal.querySelector(`#${MODAL_ID}-preview`);
        if (old) old.remove();
        preview.id = `${MODAL_ID}-preview`;
        modal.appendChild(preview);
      }
    );
  } catch (err) {
    setLoading(false);
    showStatus("Failed to send message to background: " + err.message, true);
    console.error("sendMessage error", err);
  }
}

// ------------------ Button inject & observer ------------------
function injectFloatingOpenButton() {
  if (document.getElementById(BUTTON_ID)) return;
  const btn = document.createElement("button");
  btn.id = BUTTON_ID;
  btn.textContent = "✨ Generate Email";
  btn.style.cssText = `
    position: fixed;
    bottom: 28px;
    right: 28px;
    padding: 10px 14px;
    border-radius: 999px;
    background: #1a73e8;
    color: white;
    border: none;
    cursor: pointer;
    z-index: 2147483647;
    box-shadow: 0 6px 18px rgba(0,0,0,0.25);
    font-size: 14px;
  `;
  btn.addEventListener("click", () => {
    createModal();
  });
  document.body.appendChild(btn);
}

// Observe Gmail UI for changes and inject floating button
const mainObserver = new MutationObserver(() => {
  // only inject the open button once Gmail has finished initial rendering
  const gmailShell = document.querySelector('div[role="main"], div[gh="mtb"]');
  if (gmailShell) {
    injectFloatingOpenButton();
  }
});
mainObserver.observe(document.body, { childList: true, subtree: true });

// ensure modal and button exist on start
createModal();
injectFloatingOpenButton();
