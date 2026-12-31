(() => {
  const direct = document.contentType.startsWith('image/');
  const load = () => import(chrome.runtime.getURL('viewer/viewer.js'));
  let current;
  let sequence = 0;
  async function show(src, overlay) {
    if (!/^(https?:|file:|blob:|data:image\/)/i.test(src)) return;
    const request = ++sequence;
    const { openViewer } = await load();
    if (request !== sequence) return;
    current?.close();
    const viewer = await openViewer(src, overlay);
    if (request !== sequence) viewer.close();
    else current = viewer;
  }

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (message.type !== 'view') return;
    if (direct) {
      current?.reset();
      respond(true);
      return;
    }
    show(message.src, true).then(() => respond(true), () => respond(false));
    return true;
  });
  if (direct) show(location.href, false);
})();
