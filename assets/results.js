// Results and ablation panels (Aion-style: pill menu of benchmarks + one bar chart; hover for values; "Show table").
// Numbers: Dash3R paper tables main_pose_table, tre_table, nexar_long_tail and the ablation tables.
(() => {
  const OURS = 'Dash3R';
  const M = ['MegaSaM', 'ViPE', 'Rig3R', 'VGGT-Ω', 'Depth Anything 3', 'OpenVO', 'LA-Pose', OURS];
  const GTMET = [['S-ATE', 'm'], ['RPE', '°'], ['RTE', 'm'], ['Scale err.', '%']];
  // [S-ATE m, RPE deg, RTE m, scale %] per method (M order); null = up to scale, not reported
  const gt = (name, v, src) => ({ t: name, metrics: GTMET, v: Object.fromEntries(M.map((m, i) => [m, v[i]])), src });
  const tre = (name, v, src) => ({ t: name, metrics: [['TRE', '%']], v: Object.fromEntries(M.map((m, i) => [m, [v[i]]])), src });
  const RES = [
    gt('Dash3R-Bench GT', [[32.694, 2.051, 3.686, 41.600], [17.059, 0.526, 3.191, 43.811], [13.433, 1.094, null, null], [10.087, 1.058, null, null], [13.211, 1.135, 1.969, 17.442], [12.037, 0.939, 2.133, 17.011], [6.648, 0.870, 1.650, 34.464], [0.957, 0.224, 0.233, 1.708]],
      '1,000 held-out fleet clips with RTK/INS · S-ATE Sim(3)-aligned · Rig3R and VGGT-Ω are up to scale (no RTE / scale)'),
    gt('NVIDIA AV', [[28.986, 1.028, 4.244, 59.450], [9.554, 0.330, 1.578, 44.531], [12.304, 0.679, null, null], [5.224, 0.469, null, null], [9.493, 0.503, 1.151, 16.371], [7.288, 0.494, 1.043, 20.606], [5.261, 0.623, 1.158, 44.510], [0.568, 0.206, 0.209, 1.802]],
      'NVIDIA PhysicalAI AV · Rig3R and VGGT-Ω are up to scale (no RTE / scale)'),
    gt('KITTI (zero-shot)', [[1.857, 0.222, 0.710, 28.704], [2.010, 0.069, 0.562, 24.115], [4.419, 1.164, null, null], [1.896, 0.192, null, null], [1.717, 0.224, 0.328, 12.680], [1.272, 0.221, 0.220, 11.216], [3.499, 0.821, 2.022, 103.385], [1.171, 0.189, 0.243, 8.987]],
      'Zero-shot for Dash3R; Rig3R and OpenVO report training on KITTI'),
    tre('Dashcam (TRE)', [3.564, 1.371, 2.384, 1.449, 1.597, 3.649, 2.983, 1.146], 'Dash3R-Bench dashcam split, 1,000 online clips, no ground truth'),
    tre('GT split (TRE)', [7.248, 2.675, 2.850, 2.524, 2.097, 3.373, 1.998, 1.455], 'Dash3R-Bench GT split · the ground-truth trajectories themselves score 1.441%'),
    tre('Nexar crashes (TRE)', [12.355, 4.405, 5.007, 1.873, 3.957, 3.024, 3.122, 1.379], '100 real crash and near-collision dashcam clips (Nexar)'),
  ];
  const ab = (name, rows) => ({ t: name, keep: true, metrics: [['GT S-ATE', 'm'], ['Dashcam TRE', '%']], v: Object.fromEntries(rows.map(r => [r[0], [r[1], r[2]]])), ours: rows.find(r => r[3])[0],
    src: 'One factor of the final recipe changed per row; 75k steps · Dash3R-Bench GT S-ATE (m), Dash3R-Bench dashcam TRE (%)' });
  const ABL = [
    ab('Closing the gap', [['Baseline supervision', 2.236, 1.917], ['+ dashcam augmentation', 2.436, 1.790], ['+ world modeling (Dash3R)', 2.239, 1.699, 1]]),
    ab('Training data', [['Fleet only', 2.096, 1.857], ['Fleet + dashcam', 2.208, 1.800], ['Fleet + synthetic', 2.092, 1.720], ['All (Dash3R)', 2.239, 1.699, 1]]),
    ab('Initialization', [['DINOv2', 5.288, 2.708], ['DINOv3', 4.436, 2.276], ['VideoMAE', 3.738, 2.015], ['V-JEPA 2.1 (Dash3R)', 2.239, 1.699, 1]]),
  ];

  const fmt = (x) => x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3);

  function panel(root, menu, card, P, defaultMetric) {
    const tip = document.createElement('div'); tip.className = 'nm-tip'; root.appendChild(tip);
    const body = card.appendChild(document.createElement('div'));
    let cur = 0, showTable = false;
    P.forEach(p => { p.mi = defaultMetric || 0; });
    function render() {
      const p = P[cur], mi = p.mi, [mname, unit] = p.metrics[mi];
      const ours = p.ours || OURS;
      menu.querySelectorAll('.nm-task').forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-selected', i === cur); });
      let names = Object.keys(p.v).filter(k => p.v[k][mi] != null);
      if (!p.keep) names.sort((a, b) => p.v[a][mi] - p.v[b][mi]);
      const mx = Math.max(...names.map(k => p.v[k][mi]));
      const best = Math.min(...names.map(k => p.v[k][mi]));
      const sw = p.metrics.length > 1
        ? `<span class="nm-sw">${p.metrics.map(([n], i) => `<button data-i="${i}" class="${i === mi ? 'on' : ''}">${n}</button>`).join('')}</span>`
        : `<span class="nm-sw fixed"><button class="on" disabled>${mname}</button></span>`;
      const missing = Object.keys(p.v).filter(k => p.v[k][mi] == null);
      body.innerHTML = `<div class="nm-h"><b>${p.t}</b><span title="lower is better">${mname} (${unit}) &darr;</span>${sw}</div>`
        + `<div class="nm-bars">${names.map(k => `<div class="nm-bar${k === ours ? ' ours' : ''}" data-tip="${k}: ${fmt(p.v[k][mi])} ${unit}${p.v[k][mi] === best && !p.keep ? ' (best)' : ''}">`
          + `<span class="nm-name">${k === OURS ? 'Dash3R (ours)' : k}</span><span class="nm-tr"><i data-w="${(p.v[k][mi] / mx * 100).toFixed(1)}"></i></span><span class="nm-v">${fmt(p.v[k][mi])}</span></div>`).join('')}</div>`
        + `<div class="nm-foot"><span class="nm-src">${p.src}${missing.length ? ` · not shown: ${missing.join(', ')}` : ''}</span>`
        + `<button type="button" class="nm-tt" aria-expanded="${showTable}">${showTable ? 'Hide table' : 'Show table'}</button></div>`
        + (showTable ? table(p) : '');
      requestAnimationFrame(() => requestAnimationFrame(() => body.querySelectorAll('.nm-tr i').forEach(i => { i.style.width = i.dataset.w + '%'; })));
      body.querySelectorAll('.nm-sw button:not([disabled])').forEach(b => b.addEventListener('click', () => { p.mi = +b.dataset.i; render(); }));
      body.querySelector('.nm-tt').addEventListener('click', () => { showTable = !showTable; render(); });
    }
    function table(p) {
      const ours = p.ours || OURS, names = Object.keys(p.v);
      const best = p.metrics.map((_, i) => Math.min(...names.map(k => p.v[k][i]).filter(x => x != null)));
      return `<table class="nm-tab"><thead><tr><th></th>${p.metrics.map(([n, u]) => `<th>${n} (${u}) &darr;</th>`).join('')}</tr></thead><tbody>`
        + names.map(k => `<tr class="${k === ours ? 'ours' : ''}"><td>${k === OURS ? 'Dash3R (ours)' : k}</td>${p.v[k].map((x, i) => `<td class="${x === best[i] ? 'b' : ''}">${x == null ? '&ndash;' : fmt(x)}</td>`).join('')}</tr>`).join('')
        + '</tbody></table>';
    }
    P.forEach((p, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'nm-task'; b.setAttribute('role', 'tab'); b.textContent = p.t;
      b.addEventListener('click', () => { if (cur !== i) { cur = i; render(); } });
      menu.appendChild(b);
    });
    render();
    root.addEventListener('pointerover', (e) => {
      const d = e.target.closest('.nm-bar');
      if (!d) { tip.style.opacity = 0; return; }
      const b = d.querySelector('.nm-tr').getBoundingClientRect(), rb = root.getBoundingClientRect();
      tip.textContent = d.dataset.tip; tip.style.opacity = 1;
      tip.style.left = Math.min(Math.max(b.left + b.width / 2 - rb.left, 120), rb.width - 120) + 'px'; tip.style.top = (b.top - rb.top - 4) + 'px';
    });
    root.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  }
  const $ = (id) => document.getElementById(id);
  if ($('numbers')) panel($('numbers'), $('nmtabs'), $('nmchart'), RES, 0);
  if ($('ablations')) panel($('ablations'), $('abtabs'), $('abchart'), ABL, 1);
})();
