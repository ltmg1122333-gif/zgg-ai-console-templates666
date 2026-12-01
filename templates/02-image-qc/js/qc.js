/* ==========================================================================
   02 · 商品图质检与返修台 —— 交互逻辑
   - 两个视图共用同一个 viewBox：点问题、拖动、缩放时同步
   - 问题状态：open → fixing → fixed →（复检）passed；未修复的复检后为 failed
   - 复检：扫描线扫过 AI 图，10 项质检逐项判定，弧形环逐段点亮
   License: MIT
   ========================================================================== */
(function () {
  'use strict';

  var M = window.QC_MOCK, S = window.QCScene;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrowMQ = matchMedia('(max-width: 640px)');
  var EASE = function (t) { return 1 - Math.pow(1 - t, 3); };

  var vRef = $('#vRef .canvas'), vAi = $('#vAi .canvas');
  var svgRef = $('svg', vRef), svgBefore = $('svg.before', vAi), svgAfter = $('svg.after', vAi);
  var canvases = [vRef, vAi], svgs = [svgRef, svgBefore, svgAfter];

  var STATUS = { open: '待修复', fixing: '修复中', fixed: '已修复 · 待复检', passed: '复检通过', failed: '复检未通过' };

  var state = {
    vb: { x: 0, y: 0, w: 800, h: 800 },
    active: null,
    after: false,
    busy: false,
    round: 0,
    issues: {},
    checks: []
  };

  function init() {
    state.issues = {};
    M.issues.forEach(function (it) { state.issues[it.id] = { status: 'open' }; });
    state.checks = M.checks.map(function (c) { return c.passWhen ? false : true; });
    state.active = null;
    state.after = false;
    state.busy = false;
    state.round = 0;
  }

  /* ---------------- 画面 ---------------- */
  function fixedSet() {
    var f = {};
    Object.keys(state.issues).forEach(function (k) {
      var s = state.issues[k].status;
      if (s === 'fixed' || s === 'passed') f[k] = true;
    });
    return f;
  }
  function drawScenes() {
    svgRef.innerHTML = S.render('r', { mode: 'ref' });
    svgBefore.innerHTML = S.render('b', { mode: 'ai' });
    drawAfter();
  }
  function drawAfter() { svgAfter.innerHTML = S.render('a', { mode: 'ai', fixed: fixedSet() }); }

  function setAfter(on) {
    state.after = on;
    vAi.classList.toggle('show-after', on);
    document.querySelectorAll('.seg button').forEach(function (b) {
      b.setAttribute('aria-checked', String((b.dataset.v === 'after') === on));
    });
  }

  /* ---------------- 同步视窗 ---------------- */
  function size() { return { W: vRef.clientWidth || 1, H: vRef.clientHeight || 1 }; }
  function applyVB() {
    var v = state.vb, s = v.x.toFixed(2) + ' ' + v.y.toFixed(2) + ' ' + v.w.toFixed(2) + ' ' + v.h.toFixed(2);
    svgs.forEach(function (el) { el.setAttribute('viewBox', s); });
    $('#zoomPct').textContent = Math.round(800 / v.w * 100) + '%';
    placeLabels();
  }
  function fitVB() {
    var z = size(), r = z.H / z.W;
    // 让 800×800 的画面完整可见
    return r >= 1 ? { x: 0, y: (800 - 800 * r) / 2, w: 800, h: 800 * r }
                  : { x: (800 - 800 / r) / 2, y: 0, w: 800 / r, h: 800 };
  }
  function focusVB(f) {
    var z = size(), r = z.H / z.W, w = f.w, h = w * r;
    if (r > 1.25) { h = f.w * 1.1; w = h / r; }
    return { x: f.cx - w / 2, y: f.cy - h / 2, w: w, h: h };
  }
  var anim = 0;
  function animateTo(t, ms) {
    cancelAnimationFrame(anim);
    if (reduce || ms === 0) { state.vb = t; applyVB(); return; }
    var f = Object.assign({}, state.vb), t0 = performance.now(), d = ms || 700;
    (function step(now) {
      var k = EASE(Math.min(1, (now - t0) / d));
      state.vb = { x: f.x + (t.x - f.x) * k, y: f.y + (t.y - f.y) * k, w: f.w + (t.w - f.w) * k, h: f.h + (t.h - f.h) * k };
      applyVB();
      if (k < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  function zoomBy(factor, px, py) {
    var z = size(), v = state.vb;
    var s = Math.min(z.W / v.w, z.H / v.h);
    var ox = (z.W - v.w * s) / 2, oy = (z.H - v.h * s) / 2;
    if (px == null) { px = z.W / 2; py = z.H / 2; }
    var wx = v.x + (px - ox) / s, wy = v.y + (py - oy) / s;
    var nw = Math.min(1600, Math.max(90, v.w / factor)), k = nw / v.w, nh = v.h * k;
    state.vb = { x: wx - (wx - v.x) * k, y: wy - (wy - v.y) * k, w: nw, h: nh };
    applyVB();
  }
  function project(pt) {
    var z = size(), v = state.vb;
    var s = Math.min(z.W / v.w, z.H / v.h);
    var ox = (z.W - v.w * s) / 2, oy = (z.H - v.h * s) / 2;
    return { x: ox + (pt[0] - v.x) * s, y: oy + (pt[1] - v.y) * s, W: z.W, H: z.H };
  }

  /* ---------------- 浮动标签 ---------------- */
  var labelEls = { ref: {}, ai: {} };
  function buildLabels() {
    ['ref', 'ai'].forEach(function (k) {
      var host = $('.labels', k === 'ref' ? vRef : vAi);
      host.innerHTML = '';
      labelEls[k] = {};
      M.issues.forEach(function (it) {
        var el = document.createElement('div');
        el.className = 'lbl' + (k === 'ref' ? ' ref' : '');
        el.innerHTML = '<button type="button" class="pill"><b></b><span class="txt"></span></button><span class="line"></span><span class="dot"></span>';
        $('.pill', el).addEventListener('click', function (e) { e.stopPropagation(); select(it.id); });
        $('.pill', el).setAttribute('aria-label', it.no + ' ' + it.title);
        host.appendChild(el);
        labelEls[k][it.id] = el;
      });
    });
    refreshLabels();
  }
  function refreshLabels() {
    M.issues.forEach(function (it) {
      var st = state.issues[it.id].status;
      var a = labelEls.ai[it.id], r = labelEls.ref[it.id];
      if (!a) return;
      a.dataset.status = st;
      $('b', a).textContent = st === 'passed' ? '✓' : it.no;
      $('.txt', a).textContent = st === 'fixed' ? it.title + ' · 已修复' : st === 'passed' ? '复检通过' : it.title;
      a.classList.toggle('is-active', state.active === it.id);
      $('.txt', r).textContent = it.refNote;
      r.classList.toggle('is-active', state.active === it.id);
      r.style.display = state.active === it.id ? '' : 'none';
    });
    placeLabels();
  }
  function placeLabels() {
    var len = narrowMQ.matches ? 26 : 52;
    var compact = state.vb.w > 520;   // 全图时只显示编号，避免标签互相遮挡
    vRef.classList.toggle('compact', compact);
    vAi.classList.toggle('compact', compact);
    ['ref', 'ai'].forEach(function (k) {
      M.issues.forEach(function (it) {
        var el = labelEls[k][it.id];
        if (!el) return;
        var p = project(it.point);
        var out = p.x < 8 || p.x > p.W - 8 || p.y < 8 || p.y > p.H - 4;
        // 聚焦某个问题时，只显示该问题的标签
        var hide = !compact && state.active && state.active !== it.id;
        el.style.visibility = out || hide ? 'hidden' : 'visible';
        var b = compact && it.badge ? it.badge : [0, 0];
        el.style.setProperty('--len', len + 'px');
        el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) ' + (compact ? 'translate(-50%,-50%) translate(' + b[0] + 'px,' + b[1] + 'px)' : 'translate(-50%,-100%) translateY(6px)');
      });
    });
  }

  /* ---------------- 弧形环 ---------------- */
  var ringEl = $('#ring'), segs = [];
  function buildRing() {
    var cx = 150, cy = 158, ri = 94, ro = 142, n = 10, gap = 3.2;
    var total = 180, seg = (total - gap * (n - 1)) / n;
    function pol(a, r) { var t = a * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
    ringEl.innerHTML = '';
    segs = [];
    for (var i = 0; i < n; i++) {
      var a1 = 180 + i * (seg + gap), a2 = a1 + seg;
      var p1 = pol(a1, ro), p2 = pol(a2, ro), p3 = pol(a2, ri), p4 = pol(a1, ri);
      var d = 'M' + p1 + 'A' + ro + ' ' + ro + ' 0 0 1 ' + p2 + 'L' + p3 + 'A' + ri + ' ' + ri + ' 0 0 0 ' + p4 + 'Z';
      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d.replace(/,/g, ' '));
      path.setAttribute('fill', '#E8E3D8');
      path.setAttribute('stroke-linejoin', 'round');
      path.setAttribute('stroke-width', '5');
      path.setAttribute('stroke', '#E8E3D8');
      ringEl.appendChild(path);
      segs.push(path);
    }
  }
  function paintSeg(i, pass, isIssue) {
    var c = pass ? '#FE9B66' : (isIssue ? '#F1D2CC' : '#E8E3D8');
    segs[i].setAttribute('fill', c);
    segs[i].setAttribute('stroke', c);
  }
  function passCount() { return state.checks.filter(Boolean).length; }
  var scoreAnim = 0, shownScore = 0;
  function setScore(to) {
    cancelAnimationFrame(scoreAnim);
    var from = shownScore, t0 = performance.now(), d = reduce ? 1 : 900;
    (function step(now) {
      var k = EASE(Math.min(1, (now - t0) / d));
      shownScore = Math.round(from + (to - from) * k);
      $('#scoreNum').textContent = shownScore;
      if (k < 1) scoreAnim = requestAnimationFrame(step);
    })(t0);
  }
  function renderChecks(flashIdx) {
    var ul = $('#checks');
    ul.innerHTML = M.checks.map(function (c, i) {
      var cls = state.checks[i] ? 'pass' : 'fail';
      if (i === flashIdx) cls += ' flash';
      return '<li class="' + cls + '"><i></i>' + c.name + '</li>';
    }).join('');
    $('#scoreSub').textContent = passCount() + ' / ' + M.checks.length + ' 项通过';
  }
  function paintRingAll(stagger) {
    M.checks.forEach(function (c, i) { paintSeg(i, false, !!c.passWhen); });
    M.checks.forEach(function (c, i) {
      setTimeout(function () { paintSeg(i, state.checks[i], !!c.passWhen); }, stagger ? 300 + i * 120 : 0);
    });
    setScore(passCount() * 10);
  }

  /* ---------------- 问题列表 / 详情 ---------------- */
  function renderIssues() {
    var list = $('#issueList');
    list.innerHTML = '';
    M.issues.forEach(function (it, i) {
      var st = state.issues[it.id].status;
      var b = document.createElement('div');
      b.className = 'issue' + (list.dataset.init ? '' : ' rise');
      b.style.animationDelay = (0.25 + i * 0.08) + 's';
      b.setAttribute('role', 'option');
      b.tabIndex = 0;
      b.dataset.id = it.id;
      b.dataset.status = st;
      b.setAttribute('aria-selected', String(state.active === it.id));
      var canFix = st === 'open' || st === 'failed';
      b.innerHTML =
        '<span class="num">' + (st === 'passed' ? '✓' : it.no) + '</span>' +
        '<span><span class="ttl">' + it.title + '</span><span class="meta"><span class="lv">' + it.level + '</span>·<span class="st">' + STATUS[st] + '</span></span></span>' +
        '<button type="button" class="act"' + (canFix && !state.busy ? '' : ' disabled') + '>' + (canFix ? '修复' : st === 'fixing' ? '…' : st === 'passed' ? '通过' : '已修复') + '</button>' +
        '<span class="bar"><i></i></span>';
      b.addEventListener('click', function () { select(it.id); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(it.id); }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var j = Math.max(0, Math.min(M.issues.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
          select(M.issues[j].id, true);
        }
      });
      $('.act', b).addEventListener('click', function (e) { e.stopPropagation(); if (canFix) fix(it.id); });
      list.appendChild(b);
    });
    list.dataset.init = '1';
    var open = M.issues.filter(function (it) { return state.issues[it.id].status !== 'passed'; }).length;
    $('#issueCount').textContent = open + ' / ' + M.issues.length;
  }
  function renderDetail() {
    var d = $('#detail');
    var it = M.issues.filter(function (x) { return x.id === state.active; })[0];
    if (!it) {
      var left = M.issues.filter(function (x) { return state.issues[x.id].status !== 'passed'; }).length;
      d.innerHTML = '<span class="big">' + left + '</span><div><h3>' + (left ? '处待处理问题' : '全部问题已复检通过') + '</h3><p>' +
        (left ? '点左侧问题或图上的标签，两张图会同步放大到同一位置；修复后切换「修复前 / 修复后」对比，再执行复检。' : '这张图可以上架了。点「重置演示」可以从头再看一遍。') +
        '</p></div><button type="button" class="cta ghost" id="dFirst">' + (left ? '从第一个问题开始' : '查看全图') + '</button>';
      $('#dFirst').addEventListener('click', function () {
        var first = M.issues.filter(function (x) { return state.issues[x.id].status !== 'passed'; })[0];
        if (first) select(first.id); else fit();
      });
      return;
    }
    var st = state.issues[it.id].status;
    var label = st === 'open' || st === 'failed' ? '修复此项' : st === 'fixing' ? '修复中…' : st === 'fixed' ? (state.after ? '看修复前' : '看修复后') : '复检通过';
    d.innerHTML = '<span class="big">' + it.no + '</span><div><h3>' + it.title + ' · ' + STATUS[st] + '</h3><p>' + it.desc + '</p></div>' +
      '<button type="button" class="cta' + (st === 'fixed' ? ' ghost' : '') + '" id="dAct"' + ((st === 'fixing' || st === 'passed' || (state.busy && st !== 'fixed')) ? ' disabled' : '') + '>' + label + '</button>';
    $('#dAct').addEventListener('click', function () {
      if (st === 'open' || st === 'failed') fix(it.id);
      else if (st === 'fixed') { setAfter(!state.after); renderDetail(); }
    });
  }

  function select(id, keepFocus) {
    state.active = id;
    var it = M.issues.filter(function (x) { return x.id === id; })[0];
    $('#focusLabel').textContent = it.no + ' ' + it.title;
    animateTo(focusVB(it.focus), 750);
    renderIssues();
    renderDetail();
    refreshLabels();
    if (keepFocus) { var el = document.querySelector('.issue[data-id="' + id + '"]'); if (el) el.focus(); }
    if (narrowMQ.matches) {
      var top = $('.viewers').getBoundingClientRect().top + scrollY - 8;
      if (Math.abs(scrollY - top) > 40) scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  function fit() {
    state.active = null;
    $('#focusLabel').textContent = '全图';
    animateTo(fitVB(), 650);
    renderIssues();
    renderDetail();
    refreshLabels();
  }

  /* ---------------- 修复 / 复检 ---------------- */
  function setVerdict(st, text) {
    var v = $('#verdict');
    v.dataset.state = st;
    v.lastElementChild.textContent = text;
  }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.tm);
    toast.tm = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function syncButtons() {
    var anyFixable = M.issues.some(function (it) { var s = state.issues[it.id].status; return s === 'open' || s === 'failed'; });
    $('#fixAllBtn').disabled = state.busy || !anyFixable;
    $('#recheckBtn').disabled = state.busy;
  }

  function fix(id, done) {
    var rec = state.issues[id];
    if (rec.status !== 'open' && rec.status !== 'failed') { if (done) done(); return; }
    var it = M.issues.filter(function (x) { return x.id === id; })[0];
    state.busy = true;
    rec.status = 'fixing';
    select(id);
    setAfter(false);
    syncButtons();
    var bar = document.querySelector('.issue[data-id="' + id + '"] .bar i');
    if (bar) { bar.style.transition = 'width ' + it.fixMs + 'ms linear'; requestAnimationFrame(function () { bar.style.width = '100%'; }); }
    setTimeout(function () {
      rec.status = 'fixed';
      drawAfter();
      setAfter(true);
      state.busy = false;
      setVerdict('pending', '待复检');
      renderIssues();
      renderDetail();
      refreshLabels();
      syncButtons();
      if (!done) toast(it.title + '已修复：可切换「修复前 / 修复后」对比，复检后计入得分');
      if (done) setTimeout(done, 450);
    }, reduce ? 50 : it.fixMs);
  }

  function fixAll() {
    var queue = M.issues.filter(function (it) { var s = state.issues[it.id].status; return s === 'open' || s === 'failed'; }).map(function (it) { return it.id; });
    if (!queue.length) return;
    (function next() {
      var id = queue.shift();
      if (!id) { toast('4 处问题已全部修复，点中间的橙色按钮执行复检'); fit(); return; }
      fix(id, next);
    })();
  }

  function recheck() {
    if (state.busy) return;
    state.busy = true;
    state.round++;
    syncButtons();
    setVerdict('running', '复检中…');
    $('#recheckBtn').classList.add('busy');
    $('#ringTag').textContent = '第 ' + state.round + ' 轮复检';
    animateTo(fitVB(), 500);
    state.active = null;
    $('#focusLabel').textContent = '全图';
    setAfter(true);
    renderIssues(); renderDetail(); refreshLabels();

    var total = reduce ? 100 : M.recheckMs;
    vAi.style.setProperty('--scan-ms', total + 'ms');
    vAi.style.setProperty('--h', (vAi.clientHeight + 120) + 'px');
    vAi.classList.remove('scanning'); void vAi.offsetWidth; vAi.classList.add('scanning');

    M.checks.forEach(function (c, i) { paintSeg(i, false, !!c.passWhen); });
    var n = M.checks.length, step = total / n;
    M.checks.forEach(function (c, i) {
      setTimeout(function () {
        var pass = true;
        if (c.passWhen) {
          var rec = state.issues[c.passWhen];
          pass = rec.status === 'fixed' || rec.status === 'passed';
          rec.status = pass ? 'passed' : 'failed';
          renderIssues(); refreshLabels();
        }
        state.checks[i] = pass;
        paintSeg(i, pass, !!c.passWhen);
        renderChecks(i);
        setScore(passCount() * 10);
        if (i === n - 1) finishRecheck();
      }, step * (i + 1));
    });
  }
  function finishRecheck() {
    state.busy = false;
    $('#recheckBtn').classList.remove('busy');
    vAi.classList.remove('scanning');
    var failed = M.issues.filter(function (it) { return state.issues[it.id].status === 'failed'; });
    if (failed.length) {
      setVerdict('fail', failed.length + ' 项未通过');
      toast('复检完成：还有 ' + failed.length + ' 项未通过，修复后再复检');
    } else {
      setVerdict('pass', '复检通过 · 可上架');
      toast('复检通过：10 / 10 项合格，可以上架');
    }
    renderIssues(); renderDetail(); refreshLabels(); syncButtons();
  }

  /* ---------------- 拖动 / 缩放 ---------------- */
  canvases.forEach(function (cv) {
    var drag = null;
    cv.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.pill')) return;
      cancelAnimationFrame(anim);
      drag = { x: e.clientX, y: e.clientY, vb: Object.assign({}, state.vb) };
      cv.setPointerCapture(e.pointerId);
      canvases.forEach(function (c) { c.classList.add('dragging'); });
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var z = size(), s = Math.min(z.W / drag.vb.w, z.H / drag.vb.h);
      state.vb = { x: drag.vb.x - (e.clientX - drag.x) / s, y: drag.vb.y - (e.clientY - drag.y) / s, w: drag.vb.w, h: drag.vb.h };
      applyVB();
    });
    function end() { drag = null; canvases.forEach(function (c) { c.classList.remove('dragging'); }); }
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      cancelAnimationFrame(anim);
      var r = cv.getBoundingClientRect();
      zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
  });

  /* ---------------- 绑定 ---------------- */
  $('#zoomIn').addEventListener('click', function () { zoomBy(1.3); });
  $('#zoomOut').addEventListener('click', function () { zoomBy(1 / 1.3); });
  $('#fitBtn').addEventListener('click', fit);
  document.querySelectorAll('.seg button').forEach(function (b) {
    b.addEventListener('click', function () { setAfter(b.dataset.v === 'after'); renderDetail(); });
  });
  $('#fixAllBtn').addEventListener('click', fixAll);
  $('#recheckBtn').addEventListener('click', recheck);
  $('#resetBtn').addEventListener('click', function () { if (!state.busy) boot(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fit(); });
  var rz = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(function () {
      var it = M.issues.filter(function (x) { return x.id === state.active; })[0];
      animateTo(it ? focusVB(it.focus) : fitVB(), 0);
    });
  });

  function boot(first) {
    init();
    var p = M.product;
    $('#productInfo').innerHTML = '<span><b>' + p.name + '</b></span><span>' + p.sku + '</span><span>' + p.batch + '</span>';
    drawScenes();
    setAfter(false);
    buildLabels();
    buildRing();
    renderChecks();
    paintRingAll(true);
    $('#ringTag').textContent = '首轮质检';
    setVerdict('fail', '4 项待修复');
    state.vb = fitVB();
    applyVB();
    $('#focusLabel').textContent = '全图';
    renderIssues();
    renderDetail();
    syncButtons();
    if (first) document.querySelectorAll('.score, .viewer, .detail, .toolbar').forEach(function (el, i) {
      el.classList.add('rise'); el.style.animationDelay = (i * 0.08) + 's';
    });
  }

  boot(true);
  window.QC = { state: state, select: select, fix: fix, fixAll: fixAll, recheck: recheck, fit: fit };
})();
