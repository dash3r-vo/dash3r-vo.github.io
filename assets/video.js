(() => {
  const vids = [...document.querySelectorAll('video.sv')];
  const inView = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => {
    inView.set(e.target, e.isIntersecting);
    if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
  }), { threshold: 0.35 });
  vids.forEach(v => io.observe(v));

  // sound buttons: one video with sound at a time
  const btns = [...document.querySelectorAll('.vbox .snd')];
  const setBtn = (b, on) => { b.textContent = on ? 'Mute' : 'Sound on'; b.classList.toggle('on', on); };
  btns.forEach(b => b.addEventListener('click', () => {
    const v = b.parentElement.querySelector('video');
    const turnOn = v.muted;
    btns.forEach(o => { const ov = o.parentElement.querySelector('video'); if (o !== b) { ov.muted = true; setBtn(o, false); } });
    v.muted = !turnOn; setBtn(b, turnOn);
    if (turnOn) { v.currentTime = 0; v.play().catch(() => {}); }
  }));
  vids.forEach(v => v.addEventListener('click', () => v.paused ? v.play().catch(() => {}) : v.pause()));

  // chapter players: auto-advance through separate clips
  const chapters = (tabsId, vidId) => {
    const tabs = [...document.querySelectorAll(`#${tabsId} .ctab`)];
    const wv = document.getElementById(vidId);
    if (!wv || !tabs.length) return;
    let cur = 0;
    const go = (i, play) => {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => { t.classList.toggle('on', k === cur); t.setAttribute('aria-selected', k === cur); t.querySelector('.pf').style.width = k < cur ? '100%' : '0'; });
      const s = (wv.dataset.prefix ? wv.dataset.prefix + '_' : '') + tabs[cur].dataset.src;
      wv.poster = `media/video/${s}_poster.jpg`;
      wv.src = `media/video/${s}.mp4`;
      if (play) wv.play().catch(() => {});
    };
    tabs.forEach((t, k) => t.addEventListener('click', () => go(k, true)));
    wv.reload = () => go(cur, true);
    wv.addEventListener('ended', () => go(cur + 1, inView.get(wv) !== false));
    wv.addEventListener('timeupdate', () => {
      if (wv.duration) tabs[cur].querySelector('.pf').style.width = (100 * wv.currentTime / wv.duration).toFixed(1) + '%';
    });
  };
  chapters('whytabs', 'whyvid');
  chapters('qvtabs', 'qualvid');
  chapters('qdtabs', 'dashvid');

  // dashcam split: overlay layers (reprojection error, predicted path), each on/off; keeps clip and time
  const dv = document.getElementById('dashvid');
  const lb = [...document.querySelectorAll('#qdview .vtab')];
  const PFX = { 'tre,lane': 'dboth', 'tre': 'dtre', 'lane': 'dlane', '': 'dnone' };
  lb.forEach(b => b.addEventListener('click', () => {
    const on = !b.classList.contains('on');
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    const act = lb.filter(o => o.classList.contains('on')).map(o => o.dataset.layer);
    document.querySelectorAll('#q-dash [data-layer]:not(.vtab)').forEach(e => { e.hidden = !act.includes(e.dataset.layer); });
    const t = dv.currentTime, playing = !dv.paused;
    dv.dataset.prefix = PFX[act.join(',')];
    dv.addEventListener('loadedmetadata', () => { try { dv.currentTime = t; } catch (e) {} if (!playing) dv.pause(); }, { once: true });
    dv.reload();
  }));
})();

// TRE steps: one video, clickable chapter tabs that seek
(() => {
  const v = document.getElementById('trevid');
  const tabs = [...document.querySelectorAll('#tretabs .ctab')];
  if (!v || !tabs.length) return;
  const t0 = tabs.map(t => +t.dataset.t);
  const idx = t => { let k = 0; t0.forEach((s, i) => { if (t >= s) k = i; }); return k; };
  tabs.forEach((t, k) => t.addEventListener('click', () => { v.currentTime = t0[k] + 0.01; v.play().catch(() => {}); }));
  v.addEventListener('timeupdate', () => {
    const t = v.currentTime, k = idx(t), end = k + 1 < t0.length ? t0[k + 1] : (v.duration || t0[k] + 1);
    tabs.forEach((b, i) => {
      b.classList.toggle('on', i === k); b.setAttribute('aria-selected', i === k);
      b.querySelector('.pf').style.width = i < k ? '100%' : i > k ? '0' : (100 * (t - t0[k]) / (end - t0[k])).toFixed(1) + '%';
    });
  });
})();
