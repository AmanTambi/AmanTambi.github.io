/* The planning page's animation (media_src/lab/plan_anim.py makes the drawing and its keys; this plays them).
   Every moving thing is an element with a list of keys [time, value]; a frame sets each one's value for the time t,
   so any moment can be shown: the scene buttons jump, Pause holds, and __planAnim.seek(t) is there for checks. */
(function () {
  var fig = document.getElementById('plan-anim');
  if (!fig) return;
  var data;
  try { data = JSON.parse(fig.querySelector('.pa-data').textContent); } catch (err) { fig.classList.remove('pa-wait'); return; }
  var svgs = { wide: fig.querySelector('.pa-wide'), tall: fig.querySelector('.pa-tall') };
  var cap = fig.querySelector('.pa-cap span'), capName = fig.querySelector('.pa-cap b'), stage = fig.querySelector('.pa-stage');
  var chips = [].slice.call(fig.querySelectorAll('.pa-scenes button'));
  var playBtn = fig.querySelector('.pa-play');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var prepped = {}, layout = null, tracks = [];
  var t = reduce ? data.still : 0, wanted = !reduce, visible = false, playing = false, last = 0, raf = 0;
  var capIdx = -1, sceneIdx = -1, fade = 1;
  var at = /^#t=([\d.]+)$/.exec(location.hash || '');            // a link to one moment: shown paused
  if (at) { wanted = false; t = Math.min(parseFloat(at[1]), data.still); }

  function prep(name) {
    return data.tracks[name].map(function (tr) {
      var el = document.getElementById(tr.id);
      if (!el) return null;
      return { el: el, p: tr.p, k: tr.k, s: tr.s, xy: tr.p === 'xy', attr: tr.p.charAt(1) === ':' ? tr.p.slice(2) : null,
               jump: tr.p === 'txt' || tr.p.charAt(0) === 'd', band: tr.p === 'band' ? tr : null, last: undefined };
    }).filter(Boolean);
  }
  function pick() {
    var name = getComputedStyle(svgs.wide).display !== 'none' ? 'wide' : 'tall';
    if (name === layout) return;
    layout = name;
    tracks = prepped[name] || (prepped[name] = prep(name));
    tracks.forEach(function (tr) { tr.last = undefined; });
    draw();
  }
  function valueAt(tr, time) {
    var k = tr.k, xy = tr.xy, lo = 0, hi = k.length - 1, mid, i, out;
    if (time <= k[0][0]) return xy ? [k[0][1], k[0][2]] : k[0][1];
    while (lo < hi) { mid = (lo + hi + 1) >> 1; if (k[mid][0] <= time) lo = mid; else hi = mid - 1; }
    var a = k[lo];
    if (lo === k.length - 1) return xy ? [a[1], a[2]] : a[1];
    var b = k[lo + 1], ez = b[xy ? 3 : 2] || 0;                    // 0 smooth, 1 linear, 2 jump
    if (ez === 2 || tr.jump) return xy ? [a[1], a[2]] : a[1];
    var u = (time - a[0]) / (b[0] - a[0]);
    if (ez === 0) u = u * u * (3 - 2 * u);
    if (tr.band) {                                                 // a list of counts: each one on its own way
      out = new Array(a[1].length);
      for (i = 0; i < out.length; i++) out[i] = a[1][i] + (b[1][i] - a[1][i]) * u;
      return out;
    }
    return xy ? [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u] : a[1] + (b[1] - a[1]) * u;
  }
  function bandPath(g, c) {
    // a band along x whose thickness at each bin is its count x g.s (plan_anim.py band_path draws the same)
    var n = c.length, top = '', bot = '', i, x, h;
    for (i = 0; i < n; i++) {
      x = (g.x0 + (i + 0.5) * g.dx).toFixed(1);
      h = c[i] * g.s / 2;
      top += 'L' + x + ' ' + (g.yc - h).toFixed(1);
      bot = 'L' + x + ' ' + (g.yc + h).toFixed(1) + bot;
    }
    return 'M' + g.x0.toFixed(1) + ' ' + g.yc.toFixed(1) + top + 'L' + (g.x0 + n * g.dx).toFixed(1) + ' ' + g.yc.toFixed(1) + bot + 'Z';
  }
  function apply(tr, v) {
    var p = tr.p, s;
    if (p === 'o') s = Math.round(v * 1000) / 1000;
    else if (tr.band) s = bandPath(tr.band, v);
    else if (tr.xy) s = 'translate(' + v[0].toFixed(2) + ' ' + v[1].toFixed(2) + ')';
    else if (p === 'type') s = Math.round(v);
    else if (p.charAt(0) === 'a') s = v.toFixed(2);
    else s = v;
    if (s === tr.last) return;
    tr.last = s;
    if (p === 'o') tr.el.style.opacity = s;
    else if (tr.band) tr.el.setAttribute('d', s);
    else if (tr.xy) tr.el.setAttribute('transform', s);
    else if (p === 'txt') tr.el.textContent = s;
    else if (p === 'type') tr.el.textContent = tr.s.slice(0, s);
    else tr.el.setAttribute(tr.attr, s);
  }
  function draw() {
    var i, c = 0, s = 0;
    for (i = 0; i < tracks.length; i++) apply(tracks[i], valueAt(tracks[i], t));
    while (c + 1 < data.caps.length && data.caps[c + 1][0] <= t) c++;
    if (c !== capIdx) { capIdx = c; cap.textContent = data.caps[c][1]; }
    while (s + 1 < data.scenes.length && data.scenes[s + 1][0] <= t) s++;
    var f = t > data.dur - 0.5 ? Math.max(0, (data.dur - t) / 0.5) : 1;      // the last half second fades out before the loop
    if (f !== fade) { fade = f; stage.style.opacity = f; }
    if (s !== sceneIdx) {
      sceneIdx = s;
      capName.textContent = data.scenes[s][1] + '.';
      chips.forEach(function (b, n) {
        b.classList.toggle('on', n === s);
        b.classList.toggle('done', n < s);
        if (n === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }
  }
  function frame(now) {
    raf = 0;
    if (!playing) return;
    t += Math.min((now - last) / 1000, 0.1);
    last = now;
    if (t >= data.dur) t = 0;
    draw();
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    var go = wanted && visible && !document.hidden;
    if (go && !playing) { playing = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!go && playing) { playing = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    playBtn.textContent = wanted ? 'Pause' : 'Play';
    playBtn.setAttribute('data-on', wanted ? '1' : '0');
    playBtn.setAttribute('aria-label', wanted ? 'Pause the animation' : 'Play the animation');
  }
  playBtn.addEventListener('click', function () {
    wanted = !wanted;
    if (wanted && t >= data.still - 0.05) t = 0;
    sync();
  });
  chips.forEach(function (b, n) {
    b.addEventListener('click', function () {
      // playing: from the scene's start; paused: the scene as it ends, so everything it brings is there to read
      var end = n + 1 < data.scenes.length ? data.scenes[n + 1][0] - 0.05 : data.still;
      t = wanted ? data.scenes[n][0] : end;
      draw();
    });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }, { threshold: 0.25 })
      .observe(fig.querySelector('.pa-stage'));
  } else { visible = true; }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', pick);
  window.__planAnim = {
    dur: data.dur,
    seek: function (x) { t = Math.max(0, Math.min(x, data.dur - 0.01)); draw(); return t; },
    pause: function () { wanted = false; sync(); },
    play: function () { wanted = true; sync(); },
    time: function () { return t; }
  };
  pick();
  fig.classList.remove('pa-wait');
  sync();
})();
