const menu = 'view-image';
const dataPage = chrome.runtime.getURL('viewer/viewer.html');
const sessionKey = tabId => 'image:' + tabId;

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({
    id: menu,
    title: chrome.i18n.getMessage('view'),
    contexts: ['image'],
    documentUrlPatterns: ['http://*/*', 'https://*/*', 'file:///*']
  });
});
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

async function viewImage(info, tab) {
  if (info.menuItemId !== menu || !info.srcUrl || tab?.id == null) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'view', src: info.srcUrl }, { frameId: 0 });
  } catch {
    // The page may predate installation, or access may be disabled.
    await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: '#b54325' });
    await chrome.action.setBadgeText({ tabId: tab.id, text: '!' });
    await chrome.action.setTitle({ tabId: tab.id, title: chrome.i18n.getMessage('refresh') });
  }
}
chrome.contextMenus.onClicked.addListener(viewImage);

chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.id === chrome.runtime.id && message.type === 'settings') {
    chrome.runtime.openOptionsPage();
  }
});

// Top-level data: documents cannot be matched by ordinary content scripts.
// Keep the payload out of the extension URL and allow Back to reach the original.
async function openDataImage({ tabId, frameId, url, documentId, transitionQualifiers }) {
  if (frameId !== 0 || tabId < 0 || !/^data:image\/[\w.+-]+[;,]/i.test(url) ||
      transitionQualifiers.includes('forward_back')) return;
  const token = crypto.randomUUID();
  const key = sessionKey(tabId);
  try {
    await chrome.storage.session.set({ [key]: { token, url } });
    const current = await chrome.webNavigation.getFrame({ tabId, frameId: 0 });
    if (current?.documentId === documentId) {
      await chrome.tabs.update(tabId, { url: dataPage + '#' + token });
    }
  } catch {
    // A closed tab or a full session store should leave the native viewer intact.
    const entry = (await chrome.storage.session.get(key))[key];
    if (entry?.token === token) await chrome.storage.session.remove(key);
  }
}
chrome.webNavigation.onCommitted.addListener(openDataImage, { url: [{ schemes: ['data'] }] });
chrome.tabs.onRemoved.addListener(tabId => chrome.storage.session.remove(sessionKey(tabId)));
