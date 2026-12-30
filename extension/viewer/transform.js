const clamp = (n, limit) => Math.min(limit, Math.max(-limit, n));

// Positions are measured from the viewport center, in screen CSS pixels.
// The minimap uses the same axes even after a quarter turn or a reflection.
export class Transform {
  constructor(width, height, vw, vh, longMode = 'read') {
    Object.assign(this, { width, height, vw, vh, longMode });
    this.reset();
  }

  get w() { return this.angle % 180 ? this.height : this.width; }
  get h() { return this.angle % 180 ? this.width : this.height; }
  get fit() { return Math.min(this.vw / this.w, this.vh / this.h); }
  get fill() { return Math.max(this.vw / this.w, this.vh / this.h); }
  get long() { return Math.max(this.w / this.h, this.h / this.w) >= 2.5; }
  get overflow() { return this.scale > this.fit + 1e-8; }

  reset() {
    Object.assign(this, { angle: 0, flipX: 1, flipY: 1, x: 0, y: 0, scale: 1 });
    this.preset(this.long && this.longMode !== 'fit' ? 'read' : this.fit < 1 ? 'fit' : 'actual');
  }

  preset(mode, px = 0, py = 0) {
    const tall = this.h > this.w;
    if (mode === 'read') {
      const cross = tall ? this.vw / this.w : this.vh / this.h;
      this.scale = this.longMode === 'width' ? cross : Math.min(1, cross);
      this.x = tall ? 0 : Math.max(0, (this.w * this.scale - this.vw) / 2);
      this.y = tall ? Math.max(0, (this.h * this.scale - this.vh) / 2) : 0;
    } else {
      const target = mode === 'actual' ? 1 : this[mode];
      if (target > this.scale && (px || py)) this.zoom(target, px, py);
      else Object.assign(this, { scale: target, x: 0, y: 0 });
      if (!this.overflow) this.x = this.y = 0;
    }
    this.mode = mode;
  }

  toggle(behavior, px, py) {
    const modes = { fit: ['actual', 'fit'], fill: ['actual', 'fill'], both: ['fit', 'fill'],
      cycle: ['actual', 'fit', 'fill'] }[behavior];
    const index = modes.indexOf(this.mode);
    const next = index < 0 ? (behavior === 'fill' ? 'fill' : 'fit') : modes[(index + 1) % modes.length];
    this.preset(next, px, py);
  }

  zoom(scale, px = 0, py = 0) {
    const next = Math.max(Math.min(.01, this.fit), Math.min(Math.max(50, this.fill), scale));
    const ratio = next / this.scale;
    this.scale = next;
    this.pan(px + (this.x - px) * ratio, py + (this.y - py) * ratio);
  }

  pan(x, y) {
    this.mode = 'manual';
    const limit = (size, view) => {
      if (this.long && size >= view) return (size - view) / 2;
      return (size + view) / 2 - Math.min(48, size / 2, view / 2);
    };
    this.x = clamp(x, limit(this.w * this.scale, this.vw));
    this.y = clamp(y, limit(this.h * this.scale, this.vh));
  }

  resize(vw, vh) {
    Object.assign(this, { vw, vh });
    if (this.mode === 'manual') this.pan(this.x, this.y);
    else this.preset(this.mode);
  }

  rotate(direction) {
    this.angle = (this.angle + 360 + 90 * direction) % 360;
    [this.flipX, this.flipY] = [this.flipY, this.flipX];
    if (this.mode === 'manual') this.pan(-direction * this.y, direction * this.x);
    else this.preset(this.mode);
  }

  css(scale = this.scale) {
    return 'scale(' + scale * this.flipX + ',' + scale * this.flipY + ') rotate(' + this.angle + 'deg)';
  }

  // Fraction of the oriented image visible in each axis.
  visible() {
    const axis = (offset, size, view) => {
      const start = Math.max(0, .5 - (view / 2 + offset) / size);
      const end = Math.min(1, .5 + (view / 2 - offset) / size);
      return [start, end - start];
    };
    return [...axis(this.x, this.w * this.scale, this.vw), ...axis(this.y, this.h * this.scale, this.vh)];
  }
}
