// AsliCheck Background Script — Context Menu Handler

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "aslicheck-verify",
    title: "Verify with AsliCheck",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "aslicheck-verify" && info.selectionText) {
    // Store selected text and open popup
    chrome.storage.local.set({ selectedText: info.selectionText }, () => {
      chrome.action.openPopup();
    });
  }
});
