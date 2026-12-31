import { Transform } from './transform.js';
import { el, toolbar } from './toolbar.js';
import { minimap } from './minimap.js';
import { bind } from './interaction.js';
import { t, settings } from '../shared/settings.js';

const sheet = fetch(chrome.runtime.getURL('viewer/viewer.css')).then(async response => {
  const css = new CSSStyleSheet();
  return css.replace(await response.text());
});

function filename(src) {
  if (/^(blob|data):/i.test(src)) return t('image');
  try { return decodeURIComponent(new URL(src).pathname.split('/').pop()) || t('image'); }
  catch { return t('image'); }
}

function mount(overlay, css) {
  const root = document.documentElement;
  let container = root;
  if (root.localName === 'svg') {
    container = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    container.setAttribute('width', '100%');
    container.setAttribute('height', '100%');
    root.append(container);
  }
  const host = el(container, 'div');
  const shadow = host.attachShadow({ mode: 'closed' });
  shadow.adoptedStyleSheets = [css];
  const dialog = (overlay || container !== root) && el(shadow, 'dialog');
  const stage = el(dialog || shadow, 'div', 'stage');
  stage.tabIndex = -1;
  stage.setAttribute('aria-label', t('name'));
  const overflow = root.style.getPropertyValue('overflow');
  const priority = root.style.getPropertyPriority('overflow');
  root.style.setProperty('overflow', 'hidden', 'important');
  if (dialog) dialog.showModal();
  stage.focus({ preventScroll: true });
  return { stage, shadow, dialog, remove() {
    if (dialog) dialog.close();
    (container === root ? host : container).remove();
    root.style.setProperty('overflow', overflow, priority);
  }};
}

function percent(scale) {
  return Number((scale * 100).toFixed(scale < .01 ? 3 : 1)) + '%';
}

export async function openViewer(src, overlay, onExit) {
  const [css, prefs] = await Promise.all([sheet, settings()]);
  const { stage, shadow, dialog, remove } = mount(overlay, css);
  const controller = new AbortController();
  const { signal } = controller;
  const surface = el(stage, 'div', 'surface');
  // Reuse the browser's decoded raster document, including one-time URLs.
  const original = !overlay && document.contentType.startsWith('image/') &&
    document.body?.querySelector(':scope > img:only-child');
  const image = original || el(surface, 'img');
  if (original) {
    original.removeAttribute('style');
    surface.append(original);
  }
  image.alt = filename(src);
  image.draggable = false;
  image.hidden = true;
  const status = el(stage, 'div', 'status glass', t('loading'));
  const toast = el(stage, 'div', 'toast glass');
  toast.hidden = true;
  const { buttons, size, help } = toolbar(stage, overlay, run);
  const drawMap = minimap(stage, image, () => update(false));
  let model, frame, idleTimer, toastTimer, smooth = false, checker = false;
  let mapEnabled = prefs.minimap;

  function close() {
    if (signal.aborted) return;
    controller.abort();
    clearTimeout(idleTimer);
    clearTimeout(toastTimer);
    cancelAnimationFrame(frame);
    chrome.storage.onChanged.removeListener(changed);
    if (shadow.fullscreenElement) document.exitFullscreen().catch(() => {});
    remove();
  }

  function wake() {
    clearTimeout(idleTimer);
    stage.classList.remove('idle');
    if (prefs.toolbar !== 'always') {
      idleTimer = setTimeout(() => {
        if (!stage.querySelector('.chrome:hover') && help.hidden) stage.classList.add('idle');
      }, 2000);
    }
  }
  function notify(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 750);
  }

  function render() {
    frame = 0;
    const { x, y, scale, flipX, flipY, mode } = model;
    image.classList.toggle('smooth', smooth);
    image.style.transform = 'translate(-50%, -50%) translate(' + x + 'px,' + y + 'px) ' + model.css();
    buttons.actual.textContent = percent(scale);
    for (const [id, pressed] of Object.entries({ horizontal: flipX < 0, vertical: flipY < 0,
      checker, fit: mode === 'fit', fill: mode === 'fill', fullscreen: !!shadow.fullscreenElement })) {
      buttons[id].setAttribute('aria-pressed', String(pressed));
    }
    drawMap(model, mapEnabled);
  }
  function update(animate) {
    smooth = animate;
    if (model && !frame) frame = requestAnimationFrame(render);
  }

  function run(action, x = 0, y = 0, steps = 1) {
    if (action === 'help' || (action === 'close' && !help.hidden)) {
      help.hidden = !help.hidden;
      wake();
      return;
    }
    if (action === 'close') {
      if (shadow.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (overlay) onExit ? onExit() : close();
      return;
    }
    if (action === 'settings') {
      chrome.runtime.sendMessage({ type: 'settings' });
      return;
    }
    if (action === 'fullscreen') {
      (shadow.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen())
        .catch(() => notify(t('unavailable')));
      return;
    }
    if (!model) return;
    const prev = model.scale;
    const { vw, vh } = model;
    switch (action) {
      case 'horizontal': model.flipX *= -1; break;
      case 'vertical': model.flipY *= -1; break;
      case 'left': case 'right': model.rotate(action === 'left' ? -1 : 1); break;
      case 'reset': model.reset(); break;
      case 'actual': case 'fit': case 'fill': model.preset(action); break;
      case 'toggle': model.toggle(prefs.doubleClick, x, y); break;
      case 'minus': case 'plus': case 'wheel': {
        const factor = 1 + prefs.speed / 100;
        let next = prev * factor ** (action === 'minus' ? -1 : steps);
        if (Math.abs(prev - 1) > .015 && Math.abs(next - 1) < .015) next = 1;
        model.zoom(next, x, y);
        break;
      }
      case 'checker': stage.classList.toggle('check', checker = !checker); break;
      case 'minimap': mapEnabled = !mapEnabled; break;
      case 'pan': model.pan(model.x + x, model.y + y); break;
      case 'arrowleft': model.pan(model.x + 64, model.y); break;
      case 'arrowright': model.pan(model.x - 64, model.y); break;
      case 'arrowup': model.pan(model.x, model.y + 64); break;
      case 'arrowdown': model.pan(model.x, model.y - 64); break;
      case 'home': case 'end': {
        const sign = action === 'home' ? 1 : -1;
        if (model.w > model.h) model.pan(sign * Math.max(0, model.w * prev - vw) / 2, model.y);
        else model.pan(model.x, sign * Math.max(0, model.h * prev - vh) / 2);
        break;
      }
    }
    if (prev !== model.scale) notify(percent(model.scale));
    update(['toggle','actual','fit','fill','plus','minus','home','end'].includes(action));
  }

  function changed(changes, area) {
    if (area !== 'local') return;
    for (const key of Object.keys(prefs)) if (changes[key]) prefs[key] = changes[key].newValue;
    if (changes.minimap) mapEnabled = prefs.minimap;
    if (model) model.longMode = prefs.longImage;
    stage.style.setProperty('--bg', prefs.background);
    stage.classList.toggle('no-bar', prefs.toolbar === 'never');
    wake();
    update(false);
  }
  changed({}, 'local');
  chrome.storage.onChanged.addListener(changed);
  bind({ stage, surface, signal, run, wake, help });
  if (dialog) dialog.oncancel = e => { e.preventDefault(); run('close'); };
  window.addEventListener('resize', () => {
    model?.resize(innerWidth, innerHeight);
    update(false);
  }, { signal });
  document.addEventListener('fullscreenchange', () => update(false), { signal });

  image.onerror = () => { status.textContent = t('error'); };
  image.onload = () => {
    if (signal.aborted) return;
    const w = image.naturalWidth, h = image.naturalHeight;
    if (!w || !h) return image.onerror();
    model = new Transform(w, h, innerWidth, innerHeight, prefs.longImage);
    image.width = w;
    image.height = h;
    size.textContent = w + ' × ' + h;
    status.hidden = true;
    render();
    image.hidden = false;
    wake();
  };
  if (!original) image.src = src;
  else if (image.complete) image.onload();
  return { close, reset: () => run('reset') };
}
