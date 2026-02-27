const storage = chrome.storage || browser.storage;

const phraseList = document.getElementById("phraseList");
const newPhraseInput = document.getElementById("newPhrase");
const addButton = document.getElementById("addPhrase");

function loadPhrases(callback) {
  storage.sync.get("nGramBank", (res) => {
    callback(res.nGramBank || []);
  });
}

function savePhrases(phrases, callback) {
  storage.sync.set({ nGramBank: phrases }, callback);
}

function refreshList() {
  loadPhrases((phrases) => {
    phraseList.innerHTML = "";
    phrases.forEach((p, i) => {
      const li = document.createElement("li");
      li.textContent = p;
      const del = document.createElement("button");
      del.textContent = "Delete";
      del.addEventListener("click", () => {
        phrases.splice(i, 1);
        savePhrases(phrases, refreshList);
      });
      li.appendChild(del);
      phraseList.appendChild(li);
    });
  });
}

addButton.addEventListener("click", () => {
  const phrase = newPhraseInput.value.trim();
  if (!phrase) return;
  loadPhrases((phrases) => {
    phrases.push(phrase);
    savePhrases(phrases, () => {
      newPhraseInput.value = "";
      refreshList();
    });
  });
});

document.addEventListener("DOMContentLoaded", refreshList);