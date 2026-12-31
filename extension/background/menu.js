export const menu = 'view-image';

async function showBadge(tabId) {
  await chrome.action.setBadgeBackgroundColor({ tabId, color: '#b54325' });
  await chrome.action.setBadgeText({ tabId, text: '!' });
  await chrome.action.setTitle({ tabId, title: chrome.i18n.getMessage('refresh') });
}

export async function viewImage(info, tab) {
  if (info.menuItemId !== menu || !info.srcUrl || tab?.id == null) return;
  const tabId = tab.id;
  const src = info.srcUrl;
  // Support depends on the browser and site access, not just the hostname.
  const handled = await chrome.tabs.sendMessage(tabId, { type: 'view', src }, { frameId: 0 })
    .catch(() => false);
  if (handled) return;

  // Navigating away can revoke blob URLs. Never forward local or privileged URLs.
  if (!/^(https?:\/\/|data:image\/)/i.test(src)) return showBadge(tabId);
  const key = 'fallback:' + tabId;
  const token = crypto.randomUUID();
  try {
    await chrome.storage.session.set({ [key]: { token, url: src } });
    const url = chrome.runtime.getURL('viewer/viewer.html#fallback-' + token);
    await chrome.tabs.update(tabId, { url });
  } catch {
    const entry = (await chrome.storage.session.get(key))[key];
    if (entry?.token === token) await chrome.storage.session.remove(key);
    await showBadge(tabId);
  }
}
