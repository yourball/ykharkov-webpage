// Background: a lattice of Bloch skyrmions drawn as a field of spins.
// Each arrow is the in-plane part of the magnetization m = (sinθ cosφ, sinθ sinφ, cosθ);
// colour follows m_z. The lattice drifts slowly, the helicity breathes, and one skyrmion follows the pointer.
(() => {
  const canvas = document.getElementById("field");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const STEP = 18, R = 64;               // grid spacing and skyrmion radius (CSS px)
  const A = 2 * R * 1.02;                // triangular lattice constant
  let w = 0, h = 0, t = 0, last = 0, frame = 0, visible = true;
  let pointer = null;                    // the skyrmion that follows the pointer

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // Nearest skyrmion centre: the drifting triangular lattice, or the pointer if it is closer.
  function nearest(x, y, ox, oy) {
    const row = Math.round((y - oy) / (A * 0.866));
    let best = null, bd = Infinity;
    for (let r = row - 1; r <= row + 1; r++) {
      const shift = (r & 1) * A / 2 + ox;
      const col = Math.round((x - shift) / A);
      for (let c = col - 1; c <= col + 1; c++) {
        const cx = c * A + shift, cy = r * A * 0.866 + oy;
        const d = (x - cx) ** 2 + (y - cy) ** 2;
        if (d < bd) { bd = d; best = [cx, cy]; }
      }
    }
    if (pointer) {
      const d = (x - pointer[0]) ** 2 + (y - pointer[1]) ** 2;
      if (d < bd) return pointer;
    }
    return best;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const ox = (t * 0.006) % A, oy = (t * 0.0025) % (A * 1.732);
    const helicity = Math.PI / 2 + 0.35 * Math.sin(t * 0.0004);   // Bloch-type, gently breathing
    const dark = document.documentElement.dataset.theme === "dark";
    const up = dark ? [126, 166, 255] : [31, 78, 158];     // m_z = +1
    const down = dark ? [63, 211, 167] : [15, 163, 127];   // m_z = -1
    ctx.lineCap = "round";
    for (let y = STEP / 2; y < h + STEP; y += STEP) {
      for (let x = STEP / 2; x < w + STEP; x += STEP) {
        const [cx, cy] = nearest(x, y, ox, oy);
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        const theta = r >= R ? 0 : Math.PI * (1 - r / R) ** 1.2;  // π at the core, 0 outside
        const phi = Math.atan2(dy, dx) + helicity;
        const s = Math.sin(theta), mz = Math.cos(theta);
        const k = (1 - mz) / 2;
        const col = up.map((u, i) => Math.round(u + (down[i] - u) * k));
        if (s < 0.08) {                  // background spins point out of the plane: just a dot
          ctx.fillStyle = `rgba(${up},0.18)`;
          ctx.beginPath(); ctx.arc(x, y, 1, 0, 6.283); ctx.fill();
          continue;
        }
        const len = 4 + 9 * s;
        const ux = Math.cos(phi) * len, uy = Math.sin(phi) * len;
        ctx.strokeStyle = `rgba(${col},${0.3 + 0.55 * s})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x - ux / 2, y - uy / 2); ctx.lineTo(x + ux / 2, y + uy / 2); ctx.stroke();
        ctx.fillStyle = `rgba(${col},${0.25 + 0.45 * k})`;
        ctx.beginPath(); ctx.arc(x + ux / 2, y + uy / 2, 1.3, 0, 6.283); ctx.fill();
      }
    }
  }

  function tick(now) {
    if (visible && !document.hidden && !still.matches) {
      t += Math.min(now - (last || now), 50);
      draw();
    }
    last = now;
    frame = requestAnimationFrame(tick);
  }

  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", e => {
    const box = canvas.getBoundingClientRect();
    pointer = [e.clientX - box.left, e.clientY - box.top];
    if (still.matches) draw();
  });
  hero.addEventListener("pointerleave", () => { pointer = null; if (still.matches) draw(); });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  window.addEventListener("themechange", draw);
  resize();
  frame = requestAnimationFrame(tick);
})();
