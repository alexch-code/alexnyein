// Original C-Chat geometry. Each point has an x, y and z coordinate.
const rnd = (a = 1) => (Math.random() * 2 - 1) * a;
function shapeDiamond(n) {
  // round brilliant: table, crown, girdle, pavilion
  const out = new Float32Array(n * 3),
    K = 16,
    R = 4.2,
    T = 2.3,
    cH = 1.45,
    pH = -4.1;
  const ring = (r, y, off = 0) =>
    Array.from({ length: K }, (_, i) => {
      const a = ((i + off) / K) * Math.PI * 2;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
  const top = ring(T, cH, 0.5),
    gir = ring(R, 0),
    cul = [0, pH, 0];
  const tris = [];
  for (let i = 0; i < K; i++) {
    const j = (i + 1) % K;
    tris.push(
      [top[i], gir[i], gir[j]],
      [top[i], top[j], gir[j]],
      [gir[i], gir[j], cul],
      [[0, cH, 0], top[i], top[j]],
    );
  }
  const area = (t) => {
    const a = t[0],
      b = t[1],
      c = t[2],
      u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    return (
      Math.hypot(
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ) / 2
    );
  };
  const ar = tris.map(area),
    tot = ar.reduce((a, b) => a + b, 0);
  for (let k = 0; k < n; k++) {
    let r = Math.random() * tot,
      i = 0;
    while (r > ar[i]) {
      r -= ar[i];
      i++;
    }
    let p = sampleTri(...tris[i]);
    if (Math.random() < 0.25) {
      const e = Math.random();
      const t = tris[i];
      p = [
        t[0][0] + (t[1][0] - t[0][0]) * e,
        t[0][1] + (t[1][1] - t[0][1]) * e,
        t[0][2] + (t[1][2] - t[0][2]) * e,
      ];
    }
    out.set(
      [
        p[0] * 1.1 + rnd(0.04),
        p[1] * 1.1 + 6.6 + rnd(0.04),
        p[2] * 1.1 + rnd(0.04),
      ],
      k * 3,
    );
  }
  return out;
}
function shapeAperture(n) {
  // lens barrel + aperture blades
  const out = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    const r = Math.random();
    let x, y, z;
    if (r < 0.42) {
      const a = Math.random() * 6.283,
        h = rnd(1.4);
      const R = 4.3 + (Math.abs(h) > 1.2 ? 0.25 : 0);
      x = Math.cos(a) * R;
      y = Math.sin(a) * R;
      z = h;
    } else if (r < 0.62) {
      const a = Math.random() * 6.283,
        rr = 3.4 + Math.random() * 0.9;
      x = Math.cos(a) * rr;
      y = Math.sin(a) * rr;
      z = 1.4;
    } else {
      const b = Math.floor(Math.random() * 7),
        a0 = (b / 7) * 6.283 + 0.35,
        rr = Math.sqrt(Math.random()) * 3.4,
        a = a0 + Math.random() * 0.9;
      const twist = 0.6 * (1 - rr / 3.4);
      x = Math.cos(a + twist) * rr;
      y = Math.sin(a + twist) * rr;
      z = 0.2 + b * 0.03 + rnd(0.03);
    }
    out.set([x, y + 5.3, z], k * 3);
  }
  return out;
}
function shapeBrowser(n) {
  // browser window with product grid
  const out = new Float32Array(n * 3),
    W = 10,
    H = 6.4;
  for (let k = 0; k < n; k++) {
    const r = Math.random();
    let x, y;
    if (r < 0.22) {
      const e = Math.random() * 2 * (W + H);
      if (e < W) {
        x = -W / 2 + e;
        y = H / 2;
      } else if (e < 2 * W) {
        x = -W / 2 + e - W;
        y = -H / 2;
      } else if (e < 2 * W + H) {
        x = -W / 2;
        y = -H / 2 + e - 2 * W;
      } else {
        x = W / 2;
        y = -H / 2 + e - 2 * W - H;
      }
    } else if (r < 0.32) {
      x = rnd(W / 2);
      y = H / 2 - 0.7 + rnd(0.02);
    } else if (r < 0.36) {
      const d = Math.floor(Math.random() * 3);
      x = -W / 2 + 0.4 + d * 0.35 + rnd(0.08);
      y = H / 2 - 0.35 + rnd(0.08);
    } else {
      const c = Math.floor(Math.random() * 4),
        cw = (W - 1.6) / 4;
      const cx = -W / 2 + 0.8 + c * (cw + 0.0) + cw / 2;
      const inImg = Math.random() < 0.7;
      x = cx + rnd(cw / 2 - 0.18);
      y = inImg ? 0.1 + Math.random() * 2.6 : -0.4 - Math.random() * 1.4;
      if (!inImg && Math.random() < 0.5)
        y = -0.4 - Math.floor(Math.random() * 3) * 0.45;
    }
    out.set([x, y + 5.2, rnd(0.12)], k * 3);
  }
  return out;
}
function shapeBars(n) {
  // stacked dashboard bars + floor grid
  const out = new Float32Array(n * 3),
    B = [2.2, 3.4, 2.8, 4.6, 3.9, 5.6, 6.4],
    w = 0.9,
    gap = 0.55,
    X0 = -(B.length * (w + gap)) / 2;
  for (let k = 0; k < n; k++) {
    let x, y, z;
    if (Math.random() < 0.8) {
      const b = Math.floor(Math.random() * B.length),
        h = B[b];
      const f = Math.random();
      x = X0 + b * (w + gap) + Math.random() * w;
      y = Math.random() * h;
      z = rnd(0.6);
      const s = Math.floor(Math.random() * 3);
      if (f < 0.25) {
        y = (Math.floor(Math.random() * 4) / 4) * h;
      }
    } else {
      x = rnd(6);
      z = rnd(2.5);
      y = -0.1;
      if (Math.random() < 0.5) x = Math.round(x * 2) / 2;
      else z = Math.round(z * 2) / 2;
    }
    out.set([x, y + 1.6, z], k * 3);
  }
  return out;
}
function sampleTri(a, b, c) {
  let u = Math.random(),
    v = Math.random();
  if (u + v > 1) {
    u = 1 - u;
    v = 1 - v;
  }
  return [
    a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v,
    a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v,
    a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v,
  ];
}

// Project the four point clouds onto canvas. No GPU or third-party library required.
export function sculpture(canvas, motion) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const n = innerWidth < 760 ? 5100 : 10600;
  const shapes = [shapeDiamond, shapeAperture, shapeBrowser, shapeBars].map(
    (generate, i) => {
      const points = generate(n);
      for (let j = 1; j < points.length; j += 3)
        points[j] -= [5.15, 5.3, 5.2, 4.8][i];
      return points;
    },
  );
  const current = shapes[0].slice(),
    from = current.slice();
  const seeds = Float32Array.from({ length: n }, () => Math.random());
  let dest = 0,
    mix = 1,
    clock = 0,
    last = 0,
    frame = 0,
    visible = false,
    tilt = 0,
    target = 0;
  function paint(t) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (last && t - last < 30 && motion.active) {
      frame = requestAnimationFrame(paint);
      return;
    }
    const dt = last ? Math.min(0.08, (t - last) / 1000) : 0;
    last = t;
    if (motion.active) clock += dt;
    mix = motion.active ? Math.min(mix + dt * 1.15, 1) : 1;
    tilt += 0.1 * (target - tilt);
    const angle = 0.18 + Math.sin(clock * 0.52) * 0.3 + tilt;
    const co = Math.cos(angle),
      si = Math.sin(angle),
      w = canvas.width,
      h = canvas.height;
    const scale = Math.min(w / 12.7, h / 10.8);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff7ee";
    for (let i = 0; i < n; i++) {
      const k = i * 3,
        q = seeds[i];
      const f = Math.max(0, Math.min(1, (mix - q * 0.21) / 0.79));
      const ease = f * f * (3 - 2 * f),
        burst = Math.sin(Math.PI * f) * 2.6;
      for (let axis = 0; axis < 3; axis++) {
        const j = k + axis;
        current[j] =
          from[j] +
          (shapes[dest][j] - from[j]) * ease +
          burst * Math.sin(q * (112 + axis * 34));
      }
      const x = current[k] * co - current[k + 2] * si,
        z = current[k] * si + current[k + 2] * co;
      const y = current[k + 1] - z * 0.115 + 0.11 * Math.sin(clock);
      const perspective = 20 / (20 - z);
      const dot = Math.max(
        0.85,
        scale * (q > 0.963 ? 0.042 : 0.023) * perspective,
      );
      ctx.globalAlpha = Math.max(
        0.1,
        Math.min(1, 0.5 + z * 0.072 + 0.22 * Math.sin(clock * 1.5 + q * 60)),
      );
      ctx.fillRect(
        w * 0.5 + x * scale * perspective,
        h * 0.48 - y * scale * perspective,
        dot,
        dot,
      );
    }
    if (motion.active) frame = requestAnimationFrame(paint);
  }
  function start() {
    cancelAnimationFrame(frame);
    last = 0;
    frame = requestAnimationFrame(paint);
  }
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    start();
  }).observe(canvas);
  new IntersectionObserver(([event]) => {
    visible = event.isIntersecting;
    start();
  }).observe(canvas);
  document.addEventListener("visibilitychange", start);
  motion.addEventListener("change", start);
  canvas.addEventListener("pointermove", (e) => {
    target = (e.offsetX / canvas.clientWidth - 0.5) * 1.5;
  });
  canvas.addEventListener("pointerleave", () => {
    target = 0;
  });
  return (index) => {
    if (index !== dest) {
      from.set(current);
      dest = index;
      mix = 0;
      start();
    }
  };
}
