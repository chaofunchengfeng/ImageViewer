import { openViewer } from './viewer.js';
import { t } from '../shared/settings.js';

document.title = t('name');
const tab = await chrome.tabs.getCurrent();
const key = 'image:' + tab.id;
const image = (await chrome.storage.session.get(key))[key];
if (image?.token === location.hash.slice(1) && image.url.startsWith('data:')) {
  await openViewer(image.url, false);
} else {
  document.body.textContent = t('expired');
}
