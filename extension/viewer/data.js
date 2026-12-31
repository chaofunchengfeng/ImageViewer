import { openViewer } from './viewer.js';
import { t } from '../shared/settings.js';

document.title = t('name');
const tab = await chrome.tabs.getCurrent();
const fallback = location.hash.startsWith('#fallback-');
const key = (fallback ? 'fallback:' : 'image:') + tab.id;
const image = (await chrome.storage.session.get(key))[key];
const token = location.hash.slice(fallback ? '#fallback-'.length : 1);
if (image?.token === token && (/^data:image\//i.test(image.url) || (fallback && /^https?:\/\//i.test(image.url)))) {
  await openViewer(image.url, fallback, () => history.back());
} else {
  document.body.textContent = t('expired');
}
