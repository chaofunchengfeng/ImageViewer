const keys = {
  h: 'horizontal', v: 'vertical', b: 'checker', f: 'fill', m: 'minimap', r: 'reset',
  '0': 'fit', '1': 'actual', '?': 'help', enter: 'fullscreen', '[': 'left', ']': 'right',
  '-': 'minus', '=': 'plus', '+': 'plus', escape: 'close',
  arrowleft: 'arrowleft', arrowright: 'arrowright', arrowup: 'arrowup', arrowdown: 'arrowdown',
  home: 'home', end: 'end'
};

export function bind({ stage, surface, signal, run, wake, help }) {
  let drag;
  const point = event => [event.clientX - innerWidth / 2, event.clientY - innerHeight / 2];

  stage.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || !help.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    const steps = -e.deltaY * (e.deltaMode === 1 ? 1 / 3 : e.deltaMode === 2 ? 1 : .01);
    if (steps) run('wheel', ...point(e), Math.max(-5, Math.min(5, steps)));
  }, { passive: false });
  surface.ondblclick = e => {
    e.preventDefault();
    run('toggle', ...point(e));
  };
  surface.onpointerdown = e => {
    if (e.button !== 0) return;
    stage.focus({ preventScroll: true });
    drag = e;
    surface.setPointerCapture(e.pointerId);
  };
  surface.onpointermove = e => {
    if (drag?.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.clientX, dy = e.clientY - drag.clientY;
    if (dx || dy) run('pan', dx, dy);
    drag = e;
  };
  surface.onlostpointercapture = () => { drag = null; };

  stage.onpointermove = wake;
  stage.onfocusin = wake;
  for (const type of ['pointerdown','pointerup','mousedown','mouseup','click','dblclick','contextmenu']) {
    stage.addEventListener(type, e => e.stopPropagation());
  }
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const action = Object.hasOwn(keys, e.key.toLowerCase()) && keys[e.key.toLowerCase()];
    if (!action || (action === 'fullscreen' && stage.getRootNode().activeElement?.localName === 'button')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat || /^(arrow|minus|plus)/.test(action)) run(action);
  }, { capture: true, signal });
}
