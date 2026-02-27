const storage = chrome.storage || browser.storage;

document.addEventListener("input", (e) => {
  if (!e.target.matches("input, textarea, [contenteditable='true']")) return;

  const el = e.target;
  storage.sync.get("nGramBank", (res) => {
    const nGramBank = res.nGramBank || [];
    const { currentSentence, suggestions } = analyzeAndSuggest(el.value, nGramBank);
    showAutocompleteDropdown(el, suggestions);
  });
});

// --- Helper: analyze text and suggest phrases ---
function analyzeAndSuggest(text, nGramBank) {
  const lastSentenceIndex = Math.max(
    text.lastIndexOf("."),
    text.lastIndexOf("!"),
    text.lastIndexOf("?")
  );
  const currentSentence = lastSentenceIndex >= 0
    ? text.slice(lastSentenceIndex + 1).trim()
    : text.trim();

  const currentSentenceLower = currentSentence.toLowerCase();

  const suggestions = nGramBank.filter(phrase =>
    phrase.toLowerCase().startsWith(currentSentenceLower) && currentSentenceLower.length > 0
  );

  return { currentSentence, suggestions };
}

// --- Helper: show dropdown below active element ---
let dropdown;
function showAutocompleteDropdown(el, suggestions) {
  if (!dropdown) {
    dropdown = document.createElement("div");
    dropdown.style.position = "absolute";
    dropdown.style.border = "1px solid #ccc";
    dropdown.style.background = "white";
    dropdown.style.zIndex = 10000;
    dropdown.style.maxWidth = "400px";
    dropdown.style.display = "none";
    document.body.appendChild(dropdown);
  }

  dropdown.innerHTML = "";
  if (suggestions.length === 0) {
    dropdown.style.display = "none";
    return;
  }

  suggestions.forEach(s => {
    const div = document.createElement("div");
    div.textContent = s;
    div.style.padding = "5px";
    div.style.cursor = "pointer";
    div.addEventListener("click", () => {
      // Insert phrase
      const text = el.value;
      const lastSentenceIndex = Math.max(
        text.lastIndexOf("."),
        text.lastIndexOf("!"),
        text.lastIndexOf("?")
      );
      const before = lastSentenceIndex >= 0 ? text.slice(0, lastSentenceIndex + 1) + " " : "";
      el.value = before + s + " ";
      el.focus();
      dropdown.style.display = "none";
    });
    dropdown.appendChild(div);
  });

  const rect = el.getBoundingClientRect();
  dropdown.style.left = rect.left + "px";
  dropdown.style.top = rect.bottom + window.scrollY + "px";
  dropdown.style.display = "block";
}