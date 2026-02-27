const storage = chrome.storage || browser.storage;

// Initialize storage if empty
storage.sync.get("nGramBank", (res) => {
  if (!res.nGramBank) {
    storage.sync.set({ nGramBank: [] });
  }
});

// Optional: context menu for inserting snippets
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "ngram_menu",
    title: "Insert Snippet",
    contexts: ["editable"]
  });
});

// Handle menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  storage.sync.get("nGramBank", (res) => {
    if (res.nGramBank && res.nGramBank.length) {
      // For simplicity, insert first snippet
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: insertSnippet,
        args: [res.nGramBank[0]]
      });
    }
  });
});

function insertSnippet(text) {
  const el = document.activeElement;
  if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
    const setter = Object.getOwnPropertyDescriptor(el.__proto__, "value").set;
    setter.call(el, text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  } else if (el.isContentEditable) {
    document.execCommand("insertText", false, text);
  }
}