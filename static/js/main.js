(function () {
  var vids = document.querySelectorAll('video[data-autoplay]');
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var hoverable = window.matchMedia('(hover: hover)').matches;
  if ('IntersectionObserver' in window && vids.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (!v.hasAttribute('data-autoplay')) return;          // swapped for its full version: the viewer drives it
        if (en.isIntersecting) { if (!hoverable || v.closest('.prose, .project-hero')) play(v); }
        else { v.pause(); }
      });
    }, { rootMargin: '120px 0px', threshold: 0.1 });
    vids.forEach(function (v) { io.observe(v); });
  } else {
    vids.forEach(function (v) { v.setAttribute('autoplay', ''); });
  }
  // Tiles: poster first, play on hover (desktop) or when scrolled into view (touch).
  if (hoverable) {
    document.querySelectorAll('.tile').forEach(function (t) {
      var v = t.querySelector('video[data-autoplay]'); if (!v) return;
      t.addEventListener('mouseenter', function () { play(v); });
      t.addEventListener('mouseleave', function () { v.pause(); });
    });
  }
  // "Watch the whole run": the hero's loop becomes the full video, with controls, in the same place
  document.querySelectorAll('a[data-full-video]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var fig = a.closest('article') && a.closest('article').querySelector('.project-hero');
      var v = fig && fig.querySelector('video');
      if (!v) return;                                          // no hero video: the link opens the file
      e.preventDefault();
      v.pause();
      v.removeAttribute('data-autoplay');
      v.loop = false;
      v.controls = true;
      if (a.dataset.poster) v.poster = a.dataset.poster;
      v.innerHTML = '';
      var src = document.createElement('source');
      src.src = a.dataset.fullVideo; src.type = 'video/mp4';
      v.appendChild(src);
      v.load();
      play(v);
      a.parentNode.remove();
      fig.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  // Chart tooltips: any element with data-tip, on hover and on keyboard focus (the text is set with textContent)
  var tipped = document.querySelectorAll('[data-tip]');
  if (tipped.length) {
    var tip = document.createElement('div');
    tip.className = 'chart-tip'; tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    var place = function (x, y) {
      var w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.min(window.innerWidth - w - 8, Math.max(8, x - w / 2)) + 'px';
      tip.style.top = Math.max(8, y - h - 12) + 'px';
    };
    var show = function (el) { tip.textContent = el.getAttribute('data-tip'); tip.classList.add('on'); };
    var hide = function () { tip.classList.remove('on'); };
    tipped.forEach(function (el) {
      el.addEventListener('pointerenter', function () { show(el); });
      el.addEventListener('pointermove', function (e) { place(e.clientX, e.clientY); });
      el.addEventListener('pointerleave', hide);
      el.addEventListener('focus', function () { show(el); var r = el.getBoundingClientRect(); place(r.left + r.width / 2, r.top); });
      el.addEventListener('blur', hide);
    });
  }
})();
