// Pointer interaction for the sticker Maker. Works on the preview <canvas>:
//   drag a sticker to move it, drag the red ↻ handle to scale + rotate,
//   two-finger pinch/twist on touch screens, keyboard for fine moves.
// Layer positions are normalised to the image box (0–1) so changing the frame
// ratio keeps the arrangement.

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/** Top-most layer under the point, using each layer's rotated rectangle. */
export function hitTest(geometry, point) {
  if (!geometry) return null;
  for (let i = geometry.layers.length - 1; i >= 0; i--) {
    const g = geometry.layers[i];
    const dx = point.x - g.cx;
    const dy = point.y - g.cy;
    const lx = dx * Math.cos(-g.rot) - dy * Math.sin(-g.rot);
    const ly = dx * Math.sin(-g.rot) + dy * Math.cos(-g.rot);
    if (Math.abs(lx) <= g.w / 2 + 6 && Math.abs(ly) <= g.h / 2 + 6) return g.uid;
  }
  return null;
}

export function handleHit(geometry, uid, point, radius = 30) {
  const g = geometry?.layers.find(layer => layer.uid === uid);
  return Boolean(g && Math.hypot(point.x - g.handle.x, point.y - g.handle.y) <= radius);
}

/** New scale/rotation from dragging the corner handle around the sticker's center. */
export function handleTransform(start, point) {
  const d0 = Math.hypot(start.handle.x - start.cx, start.handle.y - start.cy) || 1;
  const d1 = Math.hypot(point.x - start.cx, point.y - start.cy);
  const a0 = Math.atan2(start.handle.y - start.cy, start.handle.x - start.cx);
  const a1 = Math.atan2(point.y - start.cy, point.x - start.cx);
  let rotation = start.rotation + (a1 - a0) * 180 / Math.PI;
  rotation = ((rotation + 540) % 360) - 180;
  return { scale: clamp(start.scale * d1 / d0, 0.06, 1.6), rotation: Math.round(rotation) };
}

export function moveLayer(start, point, box) {
  return {
    x: clamp(start.x + (point.x - start.px) / box.w, -0.15, 1.15),
    y: clamp(start.y + (point.y - start.py) / box.h, -0.15, 1.15),
  };
}

export function attachStickerEditor(canvas, { getGeometry, getLayer, getSelected, select, update, commit }) {
  const pointers = new Map();
  let drag = null;
  const toCanvas = event => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height, k: canvas.width / rect.width };
  };

  function startPinch() {
    const uid = getSelected();
    const layer = uid && getLayer(uid);
    if (!layer || pointers.size < 2) return;
    const [a, b] = [...pointers.values()];
    drag = { kind: 'pinch', uid, d0: Math.hypot(b.x - a.x, b.y - a.y) || 1, a0: Math.atan2(b.y - a.y, b.x - a.x), scale: layer.scale, rotation: layer.rotation || 0 };
  }

  canvas.addEventListener('pointerdown', event => {
    const p = toCanvas(event);
    pointers.set(event.pointerId, p);
    canvas.setPointerCapture?.(event.pointerId);
    if (pointers.size === 2) { startPinch(); return; }
    const geometry = getGeometry();
    const selected = getSelected();
    if (selected && handleHit(geometry, selected, p, 34 * Math.max(1, p.k * 0.7))) {
      const g = geometry.layers.find(l => l.uid === selected);
      const layer = getLayer(selected);
      drag = { kind: 'handle', uid: selected, start: { cx: g.cx, cy: g.cy, handle: g.handle, scale: layer.scale, rotation: layer.rotation || 0 } };
      event.preventDefault();
      return;
    }
    const uid = hitTest(geometry, p);
    select(uid);
    if (uid) {
      const layer = getLayer(uid);
      drag = { kind: 'move', uid, start: { x: layer.x, y: layer.y, px: p.x, py: p.y } };
      event.preventDefault();
    } else drag = null;
  });

  canvas.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    const p = toCanvas(event);
    pointers.set(event.pointerId, p);
    if (!drag) return;
    const geometry = getGeometry();
    if (drag.kind === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const rotation = ((drag.rotation + (angle - drag.a0) * 180 / Math.PI + 540) % 360) - 180;
      update(drag.uid, { scale: clamp(drag.scale * d / drag.d0, 0.06, 1.6), rotation: Math.round(rotation) });
    } else if (drag.kind === 'handle') {
      update(drag.uid, handleTransform(drag.start, p));
    } else if (drag.kind === 'move' && geometry) {
      update(drag.uid, moveLayer(drag.start, p, geometry.box));
    }
  });

  const end = event => {
    pointers.delete(event.pointerId);
    if (drag && pointers.size < 2) { const done = drag; drag = null; commit?.(done.uid); }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  canvas.addEventListener('keydown', event => {
    const uid = getSelected();
    if (!uid) return;
    const layer = getLayer(uid);
    const step = event.shiftKey ? 0.05 : 0.01;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[event.key]) {
      event.preventDefault();
      update(uid, { x: clamp(layer.x + moves[event.key][0], -0.15, 1.15), y: clamp(layer.y + moves[event.key][1], -0.15, 1.15) });
      commit?.(uid);
    } else if (event.key === 'Escape') select(null);
  });
}
