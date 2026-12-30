export const t = key => chrome.i18n.getMessage(key);
export const defaults = {
  background: '#1e1e1e',
  speed: 10,
  doubleClick: 'fit',
  longImage: 'read',
  minimap: true,
  toolbar: 'auto'
};
export const settings = () => chrome.storage.local.get(defaults);
