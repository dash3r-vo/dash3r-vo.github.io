// TRE vs S-ATE scatter, drawn at the container's real size so text matches the page.
// Data and label placement follow the paper figure (segment_vs_reprojection_method_fit).
(function () {
  const el = document.getElementById('trechart');
  if (!el) return;
  // name, TRE %, S-ATE m, colour, label (x, y) in data units, anchor, leader end (x, y)
  const D = [
    ['MegaSaM', 7.248, 32.694, '#9467bd', 7.06, 28.2, 'middle', 7.18, 29.6],
    ['DROID-SLAM', 3.593, 24.41, '#2ca02c', 3.73, 26.4, 'middle', 3.66, 25.3],
    ['Depth Anything 3', 2.097, 13.211, '#1f77b4', 2.05, 21.2, 'middle', 2.06, 20.6],
    ['ViPE', 2.675, 17.059, '#bcbd22', 2.69, 18.4, 'middle', 2.68, 17.7],
    ['OpenVO', 3.373, 12.037, '#8c564b', 3.5, 11.4, 'start', 3.45, 12.0],
    ['Rig3R', 2.85, 13.433, '#e377c2', 2.99, 9.0, 'middle', 2.96, 10.3],
    ['VGGT-Ω', 2.524, 10.087, '#7f7f7f', 2.73, 6.0, 'middle', 2.68, 7.4],
    ['LA-Pose', 1.998, 6.648, '#d62728', 2.03, 3.4, 'middle', 2.02, 4.7],
    ['Dash3R', 1.455, 0.957, '#ff7f0e', 1.6, 0.957, 'start', 1.56, 0.957],
  ];
  // narrow screens: move two labels apart so they don't touch neighbouring points
  const SMALL = { 'VGGT-Ω': [3.0, 6.2, 2.62, 8.6], 'Rig3R': [3.1, 8.9, 2.95, 11.6] };
  const n = D.length;
  const mx = D.reduce((s, d) => s + d[1], 0) / n, my = D.reduce((s, d) => s + d[2], 0) / n;
  let sxx = 0, sxy = 0;
  D.forEach(d => { sxx += (d[1] - mx) ** 2; sxy += (d[1] - mx) * (d[2] - my); });
  const slope = sxy / sxx, icpt = my - slope * mx;

  const host = el.querySelector('.tc-plot');
  const tip = el.querySelector('.tc-tip');
  const X0 = 1.105, X1 = 7.594, Y0 = 0, Y1 = 37.75;

  function draw() {
    const W = host.clientWidth;
    if (!W) return;
    const small = W < 440;
    const H = Math.round(small ? Math.max(300, W * 0.98) : Math.min(440, W * 0.74));
    const m = { l: small ? 40 : 48, r: 10, t: 10, b: small ? 38 : 42 };
    const px = v => m.l + (v - X0) / (X1 - X0) * (W - m.l - m.r);
    const py = v => H - m.b - (v - Y0) / (Y1 - Y0) * (H - m.t - m.b);
    const f = v => v.toFixed(1);
    const o = [`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter of aggregated TRE against S-ATE RMSE for nine methods with a linear fit; Dash3R has the lowest of both.">`];
    for (let y = 0; y <= 35; y += 5)
      o.push(`<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${f(py(y))}" y2="${f(py(y))}"/><text class="tk" x="${m.l - 7}" y="${f(py(y) + 4)}" text-anchor="end">${y}</text>`);
    for (let x = 2; x <= 7; x++)
      o.push(`<line class="gl" x1="${f(px(x))}" x2="${f(px(x))}" y1="${m.t}" y2="${H - m.b}"/><text class="tk" x="${f(px(x))}" y="${H - m.b + 17}" text-anchor="middle">${x}</text>`);
    o.push(`<rect class="frame" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/>`);
    const xa = 1.455, xb = 7.248;
    o.push(`<line class="fit" x1="${f(px(xa))}" y1="${f(py(slope * xa + icpt))}" x2="${f(px(xb))}" y2="${f(py(slope * xb + icpt))}"/>`);
    o.push(`<text class="ax" x="${f((m.l + W - m.r) / 2)}" y="${H - 6}" text-anchor="middle">Aggregated TRE [%]</text>`);
    o.push(`<text class="ax" transform="translate(${small ? 11 : 13} ${f((m.t + H - m.b) / 2)}) rotate(-90)" text-anchor="middle">S-ATE RMSE [m]</text>`);
    D.forEach((d, i) => {
      let [name, x, y, c, lx, ly, anc, ex, ey] = d;
      if (small && SMALL[name]) [lx, ly, ex, ey] = SMALL[name];
      const ours = name === 'Dash3R';
      o.push(`<g class="m${ours ? ' ours' : ''}" data-i="${i}" style="--c:${c}">`);
      o.push(`<line class="ld" x1="${f(px(x))}" y1="${f(py(y))}" x2="${f(px(ex))}" y2="${f(py(ey))}"/>`);
      o.push(`<circle class="pt" cx="${f(px(x))}" cy="${f(py(y))}" r="${small ? 5.5 : 6.5}"/>`);
      const ty = py(ly) + (anc === 'start' ? 4.5 : 0);
      o.push(`<text class="lb" x="${f(px(lx))}" y="${f(ty)}" text-anchor="${anc}">${name}</text>`);
      o.push(`<circle class="hit" cx="${f(px(x))}" cy="${f(py(y))}" r="16" tabindex="0" aria-label="${name}: TRE ${x.toFixed(2)} percent, S-ATE ${y.toFixed(1)} metres"/>`);
      o.push('</g>');
    });
    o.push('</svg>');
    host.querySelector('svg')?.remove();
    host.insertAdjacentHTML('afterbegin', o.join(''));
    host.querySelectorAll('g.m').forEach(g => {
      const hit = g.querySelector('.hit');
      const on = () => show(g), off = () => hide(g);
      hit.addEventListener('pointerenter', on);
      hit.addEventListener('pointerleave', off);
      hit.addEventListener('focus', on);
      hit.addEventListener('blur', off);
    });
    if (el.classList.contains('in')) host.querySelector('svg').classList.add('in');
  }

  function show(g) {
    const d = D[+g.dataset.i];
    host.querySelector('svg').classList.add('hov');
    g.classList.add('on');
    tip.innerHTML = `<b style="color:${d[3]}">${d[0]}</b><span>TRE <em>${d[1].toFixed(2)}%</em></span><span>S-ATE <em>${d[2].toFixed(1)} m</em></span>`;
    const c = g.querySelector('.pt');
    const x = +c.getAttribute('cx'), y = +c.getAttribute('cy');
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    tip.classList.toggle('below', y < 90);
    tip.classList.toggle('left', x > host.clientWidth - 80);
    tip.classList.toggle('right', x < 80);
    tip.classList.add('show');
  }
  function hide(g) {
    host.querySelector('svg').classList.remove('hov');
    g.classList.remove('on');
    tip.classList.remove('show');
  }

  draw();
  let lastW = host.clientWidth;
  new ResizeObserver(() => { if (host.clientWidth !== lastW) { lastW = host.clientWidth; draw(); } }).observe(host);
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { el.classList.add('in'); host.querySelector('svg')?.classList.add('in'); io.disconnect(); }
  }), { threshold: 0.35 });
  io.observe(el);
})();
