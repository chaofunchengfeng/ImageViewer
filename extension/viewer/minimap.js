import { el } from './toolbar.js';
import { t } from '../shared/settings.js';

export function minimap(stage, image, update) {
  const box = el(stage, 'div', 'map glass');
  box.hidden = true;
  box.title = t('minimap');
  const inner = el(box, 'div', 'map-inner');
  const preview = el(inner, 'img');
  preview.draggable = false;
  const frame = el(inner, 'div', 'frame');
  let state, drag;

  function move(event) {
    const r = inner.getBoundingClientRect();
    const dx = (event.clientX - r.left - drag.x) / r.width;
    const dy = (event.clientY - r.top - drag.y) / r.height;
    const x = state.w * state.scale, y = state.h * state.scale;
    state.pan(x <= state.vw ? 0 : (.5 - dx) * x, y <= state.vh ? 0 : (.5 - dy) * y);
    update();
  }

  box.onpointerdown = event => {
    if (event.button !== 0) return;
    const r = frame.getBoundingClientRect();
    drag = event.target === frame ? {
      x: event.clientX - r.left - r.width / 2, y: event.clientY - r.top - r.height / 2
    } : { x: 0, y: 0 };
    box.setPointerCapture(event.pointerId);
    move(event);
  };
  box.onpointermove = event => { if (drag) move(event); };
  box.onlostpointercapture = () => { drag = null; };

  return (model, enabled) => {
    state = model;
    box.hidden = !enabled || !model.long || !model.overflow;
    if (box.hidden) return;
    if (!preview.src) preview.src = image.src;
    const k = Math.min(180 / model.w, 264 / model.h, .25 * model.vw / model.w, .36 * model.vh / model.h);
    inner.style.width = model.w * k + 'px';
    inner.style.height = model.h * k + 'px';
    preview.style.width = model.width * k + 'px';
    preview.style.height = model.height * k + 'px';
    preview.style.transform = 'translate(-50%, -50%) ' + model.css(1);
    const [x, width, y, height] = model.visible();
    Object.assign(frame.style, { left: x * 100 + '%', top: y * 100 + '%',
      width: width * 100 + '%', height: height * 100 + '%' });
  };
}
