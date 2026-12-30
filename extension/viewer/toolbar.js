import { t } from '../shared/settings.js';

const paths = {
  minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
  fit: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5M8 9h8v6H8z',
  fill: 'M4 4l6 6m4 4 6 6M4 9V4h5m6 16h5v-5M4 20l6-6m4-4 6-6M4 15v5h5m6-16h5v5',
  horizontal: 'M12 3v3m0 4v4m0 4v3M8 5v14H2zM16 5v14h6z',
  vertical: 'M3 12h3m4 0h4m4 0h3M5 8h14V2zM5 16h14v6z',
  left: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  right: 'M21 4v6h-6m6 0a9 9 0 1 0-1 7',
  checker: 'M4 4h16v16H4zM4 12h16M12 4v16M7 5v6m2-6v6m6 2v6m2-6v6',
  fullscreen: 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
  help: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 4 2.83q-1 .4-1 2M12 17v.2',
  settings: 'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  close: 'M5 5l14 14M19 5 5 19'
};

export const shortcuts = {
  minus: '−', plus: '+', actual: '1', fit: '0', fill: 'F', left: '[', right: ']',
  horizontal: 'H', vertical: 'V', pan: '← ↑ ↓ →', jump: 'Home / End', minimap: 'M',
  checker: 'B', fullscreen: 'Enter', reset: 'R', help: '?', close: 'Esc'
};

export function el(parent, tag, className = '', label = '') {
  const node = document.createElementNS('http://www.w3.org/1999/xhtml', tag);
  node.className = className;
  node.textContent = label;
  parent.append(node);
  return node;
}

function icon(parent, name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  parent.append(svg);
}

export function toolbar(stage, overlay, run) {
  const buttons = {};
  function button(container, action) {
    const b = el(container, 'button', action);
    const key = shortcuts[action];
    b.title = t(action) + (key ? '  (' + key + ')' : '');
    b.setAttribute('aria-label', b.title);
    if (paths[action]) icon(b, action);
    b.onclick = () => run(action);
    buttons[action] = b;
    return b;
  }

  const info = el(stage, 'div', 'info glass chrome');
  const size = el(info, 'span', 'size');
  const tools = el(stage, 'div', 'tools glass chrome');
  for (const action of ['help', 'settings', ...(overlay ? ['close'] : [])]) button(tools, action);

  const bar = el(stage, 'div', 'bar glass chrome');
  for (const group of [['minus', 'actual', 'plus'], ['fit', 'fill'], ['left', 'right'],
    ['horizontal', 'vertical'], ['checker', 'fullscreen']]) {
    const section = el(bar, 'div', 'group');
    for (const action of group) button(section, action);
  }

  const help = el(stage, 'section', 'help-panel glass');
  help.hidden = true;
  const title = el(help, 'header', '', t('help'));
  const dismiss = el(title, 'button');
  dismiss.title = t('close');
  icon(dismiss, 'close');
  dismiss.onclick = () => run('help');
  for (const [action, key] of Object.entries(shortcuts)) {
    if (!overlay && action === 'close') continue;
    const row = el(help, 'div', 'row', t(action));
    el(row, 'kbd', '', key);
  }
  return { buttons, size, help };
}
