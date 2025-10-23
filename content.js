chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'insertEmailText') {
    const composeBox = document.querySelector('[aria-label="Message Body"]');
    if (composeBox) {
      composeBox.innerText = request.text;
    }
  }
});

chrome.runtime.sendMessage(
  { action: "generateEmail", prompt: userPrompt },
  (response) => {
    if (response && response.text) {
      composeBox.focus();
      document.execCommand("insertText", false, response.text);
    } else {
      alert("❌ Failed to generate email. Check your server.");
    }
  }
);

