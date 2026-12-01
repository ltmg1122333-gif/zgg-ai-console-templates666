/* 03 · 选品快筛台 —— 交互逻辑（原创，MIT）
   卡堆：4 个 DOM 卡片循环复用；右甩进池 / 左甩淘汰 / 上甩稍后；Z 撤销。
   测试入口：window.App（state / decide / undo / reset / more） */
(function () {
  'use strict';
  var M = window.SWIPE_MOCK;
  var STATES = ['state-top', 'state-pink', 'state-green', 'state-yellow'];
  var STATE_T = [
    'translate3d(0px,0px,0) rotate(0deg) scale(1,1)',
    'translate3d(-9.51px,27.07px,0) rotate(1.146deg) scale(.94152,.92391)',
    'translate3d(-8.09px,43.7px,0) rotate(-5.143deg) scale(.88304,.86767)',
    'translate3d(-12.71px,64.35px,0) rotate(8.615deg) scale(.82456,.81022)'
  ];
  var GROUP = { right: 'pool', left: 'rejected', up: 'later' };
  var LABEL = { right: '已进池', left: '已淘汰', up: '稍后再看' };
  var COLOR = { right: 'var(--in)', left: 'var(--out)', up: 'var(--later)' };
  var PRICE_BANDS = [
    { id: 'all', name: '全部' }, { id: 'lo', name: '≤ ¥30', test: function (p) { return p <= 30; } },
    { id: 'mid', name: '¥30–60', test: function (p) { return p > 30 && p <= 60; } },
    { id: 'hi', name: '≥ ¥60', test: function (p) { return p > 60; } }
  ];
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (id) { return document.getElementById(id); };

  var state = {
    batch: 0, items: [], byId: {}, remaining: [], pool: [], rejected: [], later: [],
    history: [], filter: { cat: '全部', price: 'all', high: false }, decided: {}
  };
  var deck = $('deck'), els = [], order = [], drag = null, locked = false, uid = 0, pending = null;
  // 解锁后执行排队中的键盘 / 按钮操作，连续按键不会丢
  function unlock() {
    locked = false;
    if (pending) { var d = pending; pending = null; requestAnimationFrame(function () { decide(d); }); }
  }

  /* ---------- 工具 ---------- */
  function fmtW(n) { return n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, '') + ' 万' : String(n); }
  function pct(v, d) { return (v * 100).toFixed(d == null ? 0 : d) + '%'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function isLow(it) { return it.margin < M.limits.lowMargin; }
  function tween(el, to) {
    var from = +el.dataset.v || 0; el.dataset.v = to;
    if (from === to || reduced.matches) { el.textContent = to; return; }
    var t0 = performance.now(), dur = 520;
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 批次 ---------- */
  function loadBatch(n) {
    state.batch = n;
    state.items = M.items.map(function (it) {
      var c = Object.assign({}, it);
      if (n > 0) c.id = it.id + '-b' + (n + 1);
      return c;
    });
    state.items.forEach(function (it) { state.byId[it.id] = it; });
    state.remaining = state.items.map(function (it) { return it.id; });
    $('batchName').textContent = n ? M.batch.name.replace(/第 \d+ 批/, '第 ' + (3 + n) + ' 批') : M.batch.name;
    $('mSub').textContent = $('batchName').textContent;
  }
  function passes(id) {
    var it = state.byId[id], f = state.filter;
    if (f.cat !== '全部' && it.category !== f.cat) return false;
    var band = PRICE_BANDS.filter(function (b) { return b.id === f.price; })[0];
    if (band && band.test && !band.test(it.price)) return false;
    if (f.high && it.margin < 0.3) return false;
    return true;
  }
  function vq() { return state.remaining.filter(passes); }

  /* ---------- 卡片 DOM ---------- */
  function makeCard() {
    var el = document.createElement('article');
    el.className = 'card';
    el.innerHTML =
      '<div class="art"></div>' +
      '<div class="info"><h3></h3><p class="sub"></p><div class="row"><div class="metrics"></div>' +
      '<button type="button" class="more" aria-label="查看货源详情"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div></div>' +
      '<div class="sheet" aria-hidden="true"></div>' +
      '<span class="stamp s-in" aria-hidden="true">进池</span><span class="stamp s-out" aria-hidden="true">淘汰</span><span class="stamp s-later" aria-hidden="true">稍后</span>' +
      '<span class="tint" aria-hidden="true"></span>';
    el.addEventListener('pointerdown', onDown);
    el.querySelector('.more').addEventListener('click', function (e) {
      e.stopPropagation();
      if (el !== order[0]) return;
      el.classList.toggle('show-detail');
      el.querySelector('.sheet').setAttribute('aria-hidden', String(!el.classList.contains('show-detail')));
    });
    return el;
  }
  function fillCard(el, it) {
    if (el.dataset.id === it.id) return;
    el.dataset.id = it.id;
    el.classList.remove('show-detail');
    var low = isLow(it);
    el.querySelector('.art').innerHTML = SwipeArt.svg(it.art, it.hue, ++uid) +
      '<span class="price">¥' + it.price + '</span>' + (low ? '<span class="low">低毛利</span>' : '') +
      '<span class="src">' + esc(it.source) + '</span>';
    el.querySelector('h3').textContent = it.title;
    el.querySelector('.sub').textContent = '月销 ' + fmtW(it.monthlySales) + ' · 竞品 ' + it.rivals + ' 家';
    var heat = (it.heat >= 0 ? '↑' : '↓') + pct(Math.abs(it.heat));
    el.querySelector('.metrics').innerHTML =
      '<div class="m' + (low ? ' bad' : '') + '"><b>' + pct(it.margin) + '</b><span>毛利率</span></div>' +
      '<div class="m"><b>' + pct(it.returnRate, 1) + '</b><span>退货率</span></div>' +
      '<div class="m' + (it.heat > 0.15 ? ' up' : '') + '"><b>' + heat + '</b><span>搜索热度</span></div>';
    var profit = it.price * it.margin;
    el.querySelector('.sheet').innerHTML = '<h4>货源详情</h4><dl>' +
      '<div><dt>供应商</dt><dd>' + esc(it.supplier) + '</dd></div>' +
      '<div><dt>起订量</dt><dd>' + it.moq + ' 件</dd></div>' +
      '<div><dt>拿货价</dt><dd>¥' + it.cost.toFixed(1) + '</dd></div>' +
      '<div><dt>建议售价</dt><dd>¥' + it.price + '</dd></div>' +
      '<div class="profit"><dt>预估单件毛利</dt><dd' + (low ? ' style="color:var(--out)"' : '') + '>¥' + profit.toFixed(2) + '</dd></div></dl>';
    el.setAttribute('aria-label', it.title + '，¥' + it.price + '，毛利率 ' + pct(it.margin));
  }
  function setState(el, i) { el.classList.remove.apply(el.classList, STATES); el.classList.add(STATES[i]); }

  function layoutDeck() {
    var q = vq();
    order.forEach(function (el, i) {
      var it = q[i] && state.byId[q[i]];
      if (it) { fillCard(el, it); el.hidden = false; setState(el, i); }
      else { el.hidden = true; el.dataset.id = ''; }
      el.tabIndex = i === 0 && it ? 0 : -1;
      el.setAttribute('aria-hidden', String(i !== 0));
    });
    var empty = q.length === 0;
    $('empty').hidden = !empty;
    if (empty) {
      var filtered = state.remaining.length > 0;
      $('emptyTitle').textContent = filtered ? '当前筛选下没有商品' : '这一批已筛完';
      $('emptySub').textContent = filtered ? '还有 ' + state.remaining.length + ' 件不符合当前筛选条件' :
        '进池 ' + countIn('pool') + ' · 淘汰 ' + countIn('rejected') + ' · 稍后 ' + countIn('later');
      $('moreBtn').textContent = filtered ? '清除筛选' : '再来一批';
    }
    ['btnNo', 'btnLater', 'btnYes'].forEach(function (id) { $(id).disabled = empty; });
  }
  function countIn(g) {
    var ids = {}; state.items.forEach(function (it) { ids[it.id] = 1; });
    return state[g].filter(function (id) { return ids[id]; }).length;
  }

  /* ---------- 拖拽 ---------- */
  function onDown(e) {
    var el = e.currentTarget;
    if (locked || el !== order[0] || e.target.closest('button') || e.target.closest('.sheet')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { el: el, id: e.pointerId, sx: e.clientX, sy: e.clientY, x: 0, y: 0, vx: 0, vy: 0, lx: e.clientX, ly: e.clientY, lt: performance.now() };
    el.classList.add('is-dragging');
    el.setPointerCapture(e.pointerId);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    var now = performance.now(), dt = Math.max(1, now - drag.lt);
    drag.vx = drag.vx * .65 + ((e.clientX - drag.lx) / dt) * .35;
    drag.vy = drag.vy * .65 + ((e.clientY - drag.ly) / dt) * .35;
    drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    drag.x = dx;
    drag.y = dy < 0 ? dy : Math.min(48, dy * .3);
    paintDrag(drag.el, drag.x, drag.y);
  }
  function intent(x, y) { return (-y > Math.abs(x) && y < 0) ? 'up' : (x >= 0 ? 'right' : 'left'); }
  function paintDrag(el, x, y) {
    var rot = Math.max(-12, Math.min(12, x * .035));
    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rot + 'deg)';
    var dist = Math.max(Math.abs(x), -y);
    el.style.setProperty('--drag-shadow', String(Math.min(.24, dist / 650)));
    var dir = intent(x, y), amt = dir === 'up' ? Math.min(1, -y / 90) : Math.min(1, Math.abs(x) / 100);
    el.querySelector('.s-in').style.opacity = dir === 'right' ? amt : 0;
    el.querySelector('.s-out').style.opacity = dir === 'left' ? amt : 0;
    el.querySelector('.s-later').style.opacity = dir === 'up' ? amt : 0;
    previewNext(dist);
  }
  function clearStamps(el) { el.querySelectorAll('.stamp').forEach(function (s) { s.style.opacity = ''; }); }
  function previewNext(dist) {
    var nx = order[1]; if (!nx || nx.hidden) return;
    var r = 1 - Math.pow(1 - Math.min(1, dist / 12), 3);
    var l = 1 - Math.pow(1 - Math.min(1, dist / 96), 2);
    nx.classList.add('is-preview');
    nx.style.transform = 'translate3d(' + (-9.51 * (1 - l)) + 'px,' + (27.07 * (1 - l)) + 'px,0) rotate(' + (1.146 * (1 - l)) + 'deg) scale(' +
      (.94152 + .05848 * l) + ',' + (.92391 + .07609 * l) + ')';
    nx.querySelector('.tint').style.opacity = String(Math.max(0, 1 - r));
  }
  function releasePreview(el) {
    if (!el || !el.classList.contains('is-preview')) return;
    el.classList.remove('is-preview');
    el.getBoundingClientRect();
    el.style.transform = '';
    el.querySelector('.tint').style.opacity = '';
  }
  function endGesture() {
    if (!drag) return null;
    var d = drag, el = d.el;
    if (el.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
    el.classList.remove('is-dragging');
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onCancel);
    drag = null;
    return d;
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = endGesture();
    var dir = intent(d.x, d.y), go = false;
    if (dir === 'up') {
      var py = d.y + d.vy * 150;
      go = -d.y >= 70 || (-d.y >= 18 && -py >= 105);
    } else {
      var px = d.x + d.vx * 150;
      go = Math.abs(d.x) >= 76 || (Math.abs(d.x) >= 18 && Math.abs(px) >= 112);
      if (go && Math.abs(d.x) < 76) dir = px >= 0 ? 'right' : 'left';
    }
    if (go) decide(dir, d.x, d.y);
    else { releasePreview(order[1]); springBack(d.el, d.x, d.y); }
  }
  function onCancel(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = endGesture(); releasePreview(order[1]); springBack(d.el, d.x, d.y);
  }
  function springBack(el, x, y) {
    locked = true;
    var rot = Math.max(-12, Math.min(12, x * .035));
    var a = el.animate([
      { transform: 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rot + 'deg)' },
      { transform: STATE_T[0] }
    ], { duration: reduced.matches ? 1 : 320, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
    clearStamps(el);
    a.finished.finally(function () {
      a.cancel(); el.style.transform = ''; el.style.removeProperty('--drag-shadow'); locked = false;
    });
  }

  /* ---------- 决策 ---------- */
  function flyFrame(dir, x, y) {
    if (dir === 'up') return 'translate3d(' + (x * .4) + 'px,' + (-680) + 'px,0) rotate(' + (x * .02) + 'deg)';
    var s = dir === 'right' ? 1 : -1;
    return 'translate3d(' + (s * 540) + 'px,' + (y + Math.min(72, Math.abs(x) * .16)) + 'px,0) rotate(' + (s * 20) + 'deg)';
  }
  function decide(dir, x, y) {
    x = x || 0; y = y || 0;
    var top = order[0], id = top && !top.hidden ? top.dataset.id : null;
    if (locked) { if (!x && !y) pending = dir; return false; }
    if (!id) return false;
    if (dir === 'right' && state.pool.length >= M.limits.pool) {
      releasePreview(order[1]);
      top.style.transform = ''; clearStamps(top); top.style.removeProperty('--drag-shadow');
      top.classList.remove('shake'); void top.offsetWidth; top.classList.add('shake');
      setTimeout(function () { top.classList.remove('shake'); }, 450);
      toast('候选池已满，先导出或移出部分商品', 'var(--out)');
      return false;
    }
    locked = true;
    deck.classList.add('is-busy');
    top.classList.remove('show-detail');
    top.classList.add('is-leaving');
    var rot = Math.max(-12, Math.min(12, x * .035));
    if (x === 0 && y === 0) {
      var st = top.querySelector(dir === 'right' ? '.s-in' : dir === 'left' ? '.s-out' : '.s-later');
      st.style.opacity = 1;
    }
    var anim = top.animate([
      { transform: 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rot + 'deg)', opacity: 1 },
      { transform: flyFrame(dir, x, y), opacity: .18 }
    ], { duration: reduced.matches ? 1 : 430, easing: 'cubic-bezier(.2,.72,.18,1)', fill: 'forwards' });

    // 写入数据
    state.remaining.splice(state.remaining.indexOf(id), 1);
    state[GROUP[dir]].unshift(id);
    state.decided[id] = dir;
    state.history.push({ id: id, dir: dir });
    var it = state.byId[id];

    var next = [order[1], order[2], order[3], top];
    for (var i = 0; i < 3; i++) if (!next[i].hidden) setState(next[i], i);
    releasePreview(next[0]);
    order = next;
    renderPanels(dir === 'right' ? id : null, dir);
    toast(LABEL[dir] + ' · ' + it.title, COLOR[dir], true);
    $('live').textContent = LABEL[dir] + '：' + it.title;

    anim.finished.finally(function () {
      top.classList.add('is-recycling');
      anim.cancel();
      top.style.transform = ''; top.style.removeProperty('--drag-shadow'); clearStamps(top);
      top.classList.remove('is-leaving');
      var q = vq();
      if (q[3]) { fillCard(top, state.byId[q[3]]); top.hidden = false; } else { top.hidden = true; top.dataset.id = ''; }
      setState(top, 3);
      layoutDeck();
      top.getBoundingClientRect();
      requestAnimationFrame(function () {
        top.classList.remove('is-recycling');
        deck.classList.remove('is-busy'); unlock();
      });
    });
    return true;
  }

  // 把某件商品放回卡堆顶部（撤销、或从「稍后」里拿回来）
  function restoreTop(id, dir) {
    if (locked) return false;
    ['pool', 'rejected', 'later'].forEach(function (g) {
      var k = state[g].indexOf(id); if (k >= 0) state[g].splice(k, 1);
    });
    delete state.decided[id];
    state.remaining.unshift(id);
    if (!passes(id)) { state.filter = { cat: '全部', price: 'all', high: false }; renderFilters(); }
    locked = true;
    deck.classList.add('is-busy');
    var el = order[3];
    order = [el, order[0], order[1], order[2]];
    el.classList.add('no-trans');
    fillCard(el, state.byId[id]);
    el.hidden = false;
    layoutDeck();
    var a = el.animate([
      { transform: flyFrame(dir || 'left', 0, 0), opacity: .18 },
      { transform: STATE_T[0], opacity: 1 }
    ], { duration: reduced.matches ? 1 : 460, easing: 'cubic-bezier(.16,1,.3,1)' });
    a.finished.finally(function () {
      el.classList.remove('no-trans');
      deck.classList.remove('is-busy');
      unlock();
    });
    renderPanels(null);
    return true;
  }
  function undo() {
    if (locked || !state.history.length) return false;
    var h = state.history.pop();
    var ok = restoreTop(h.id, h.dir);
    if (ok) toast('已撤销 · ' + state.byId[h.id].title, '#fff');
    return ok;
  }

  /* ---------- 侧栏渲染 ---------- */
  function renderFilters() {
    var cats = ['全部'];
    state.items.forEach(function (it) { if (cats.indexOf(it.category) < 0) cats.push(it.category); });
    var html = cats.map(function (c) {
      var n = state.remaining.filter(function (id) { return c === '全部' || state.byId[id].category === c; }).length;
      return '<button type="button" class="pill' + (n ? '' : ' is-zero') + '" role="radio" data-cat="' + c + '" aria-checked="' + (state.filter.cat === c) + '">' +
        '<span>' + c + '</span><span class="count tnum">' + n + '</span></button>';
    }).join('');
    $('catPills').innerHTML = html;
    $('mFilters').innerHTML = html;
    $('pricePills').innerHTML = PRICE_BANDS.map(function (b) {
      return '<button type="button" class="pill no-count" role="radio" data-price="' + b.id + '" aria-checked="' + (state.filter.price === b.id) + '">' + b.name + '</button>';
    }).join('');
    $('highSwitch').setAttribute('aria-checked', String(state.filter.high));
  }
  function renderPanels(freshId, dir) {
    var total = state.items.length, done = 0, segs = '';
    var q = vq(), cur = q[0];
    state.items.forEach(function (it) {
      var d = state.decided[it.id];
      if (d) done++;
      segs += '<i class="' + (d ? { right: 'in', left: 'out', up: 'later' }[d] : (it.id === cur ? 'cur' : '')) + '"></i>';
    });
    var bar = $('segBar'); bar.style.setProperty('--n', total); bar.innerHTML = segs;
    $('doneNum').textContent = done; $('totalNum').textContent = total;
    $('leftNum').textContent = '剩 ' + state.remaining.length + ' 件';

    tween($('stIn'), countIn('pool'));
    tween($('stOut'), countIn('rejected'));
    tween($('stLater'), countIn('later'));
    if (dir) {
      var s = document.querySelector('.stat.' + { right: 'in', left: 'out', up: 'later' }[dir]);
      s.classList.add('bump'); setTimeout(function () { s.classList.remove('bump'); }, 260);
    }
    var allDone = state.pool.length + state.rejected.length + state.later.length;
    tween($('todayNum'), M.today.done + allDone);
    $('todayGoal').textContent = M.today.goal;

    // 候选池
    var pn = state.pool.length;
    tween($('poolCount'), pn); tween($('poolCap'), pn);
    $('poolMax').textContent = M.limits.pool;
    var fill = $('capFill');
    fill.style.width = Math.min(100, pn / M.limits.pool * 100) + '%';
    fill.classList.toggle('full', pn >= M.limits.pool);
    $('poolEmpty').hidden = pn > 0;
    $('poolList').innerHTML = state.pool.map(function (id) {
      var it = state.byId[id], low = isLow(it);
      return '<li class="pool-item' + (id === freshId ? ' fresh' : '') + '" data-id="' + id + '" style="' + (id === freshId ? '' : 'animation:none') + '">' +
        '<span class="thumb">' + SwipeArt.thumb(it.art, it.hue, ++uid) + '</span>' +
        '<span class="pi-text"><b>' + esc(it.title) + '</b><span>¥' + it.price + ' · 毛利 <em' + (low ? ' class="bad"' : '') + '>' + pct(it.margin) + '</em></span></span>' +
        '<button type="button" class="x-btn" data-act="unpool" aria-label="移出候选池"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></button></li>';
    }).join('');
    var nb = $('navPool'); nb.hidden = pn === 0; nb.textContent = pn;
    if (freshId) { nb.classList.remove('bump'); void nb.offsetWidth; nb.classList.add('bump'); }

    renderMini('outList', 'outCount', state.rejected, '恢复');
    renderMini('laterList', 'laterCount', state.later, '重新筛');
    renderFilters();
  }
  function renderMini(listId, countId, ids, verb) {
    tween($(countId), ids.length);
    $(listId).innerHTML = ids.length ? ids.map(function (id) {
      var it = state.byId[id];
      return '<li data-id="' + id + '"><span class="thumb">' + SwipeArt.thumb(it.art, it.hue, ++uid) + '</span><span>' + esc(it.title) + '</span>' +
        '<button type="button" data-act="restore">' + verb + '</button></li>';
    }).join('') : '<li class="none">暂无</li>';
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(text, color, canUndo) {
    var t = $('toast');
    $('toastText').innerHTML = '<i style="background:' + (color || '#fff') + ';display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:10px;vertical-align:1px"></i>' + esc(text);
    $('toastUndo').hidden = !canUndo;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 4000);
  }

  /* ---------- 抽屉（窄屏） ---------- */
  function openDrawer(section) {
    var p = $('poolPanel');
    p.classList.add('open'); $('scrim').hidden = false;
    if (section === 'out') { $('grpOut').open = true; setTimeout(function () { $('grpOut').scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 200); }
    setNav(section === 'out' ? 'out' : 'pool');
  }
  function closeDrawer() { $('poolPanel').classList.remove('open'); $('scrim').hidden = true; setNav('deck'); }
  function setNav(k) { document.querySelectorAll('.nbtn').forEach(function (b) { b.classList.toggle('active', b.dataset.nav === k); }); }

  /* ---------- 事件 ---------- */
  function press(id) { var b = $(id); b.classList.add('press'); setTimeout(function () { b.classList.remove('press'); }, 180); }
  $('btnNo').addEventListener('click', function () { decide('left'); });
  $('btnYes').addEventListener('click', function () { decide('right'); });
  $('btnLater').addEventListener('click', function () { decide('up'); });
  $('toastUndo').addEventListener('click', function () { undo(); });
  $('moreBtn').addEventListener('click', function () {
    if (state.remaining.length) { state.filter = { cat: '全部', price: 'all', high: false }; renderFilters(); layoutDeck(); renderPanels(); return; }
    more();
  });
  $('resetBtn').addEventListener('click', reset);
  $('exportBtn').addEventListener('click', function () {
    if (!state.pool.length) { toast('候选池为空，先右甩几件商品', 'var(--later)'); return; }
    toast('已导出 ' + state.pool.length + ' 个候选商品（演示）', 'var(--in)');
  });

  function onFilter(e) {
    var b = e.target.closest('.pill'); if (!b || locked) return;
    if (b.dataset.cat) state.filter.cat = b.dataset.cat;
    if (b.dataset.price) state.filter.price = b.dataset.price;
    renderFilters(); reflowDeck();
  }
  $('catPills').addEventListener('click', onFilter);
  $('mFilters').addEventListener('click', onFilter);
  $('pricePills').addEventListener('click', onFilter);
  $('highSwitch').addEventListener('click', function () { if (locked) return; state.filter.high = !state.filter.high; renderFilters(); reflowDeck(); });

  // 筛选变化时：卡堆整体换牌（淡出 → 重新叠放 → 升起）
  function reflowDeck() {
    locked = true;
    var a = deck.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px) scale(.98)' }], { duration: reduced.matches ? 1 : 180, easing: 'ease-in', fill: 'forwards' });
    a.finished.then(function () {
      layoutDeck(); renderPanels();
      var b = deck.animate([{ opacity: 0, transform: 'translateY(18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: reduced.matches ? 1 : 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      a.cancel();
      b.finished.finally(function () { locked = false; });
    });
  }

  document.addEventListener('click', function (e) {
    var act = e.target.closest('[data-act]'); if (!act) return;
    var li = act.closest('[data-id]'), id = li && li.dataset.id;
    if (!id) return;
    if (act.dataset.act === 'unpool') {
      li.classList.add('leaving');
      setTimeout(function () {
        var k = state.pool.indexOf(id); if (k < 0) return;
        state.pool.splice(k, 1); state.later.unshift(id); state.decided[id] = 'up';
        state.history = state.history.filter(function (h) { return h.id !== id; });
        renderPanels(); toast('已移出候选池，放入稍后再看', 'var(--later)');
      }, 300);
    } else if (act.dataset.act === 'restore') {
      state.history = state.history.filter(function (h) { return h.id !== id; });
      closeDrawer();
      restoreTop(id, state.decided[id] || 'up');
    }
  });

  document.querySelectorAll('.nbtn').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.nav;
      if (k === 'deck') closeDrawer();
      else if (k === 'pool' || k === 'out') openDrawer(k);
      else toast('设置（演示）：阈值、货源偏好等', '#fff');
    });
  });
  $('scrim').addEventListener('click', closeDrawer);

  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === 'Escape') { closeDrawer(); if (order[0]) order[0].classList.remove('show-detail'); return; }
    if (k === 'ArrowLeft') { e.preventDefault(); press('btnNo'); decide('left'); }
    else if (k === 'ArrowRight') { e.preventDefault(); press('btnYes'); decide('right'); }
    else if (k === 'ArrowUp') { e.preventDefault(); press('btnLater'); decide('up'); }
    else if (k === 'z' || k === 'Z') { e.preventDefault(); undo(); }
  });

  /* ---------- 启动 / 重置 ---------- */
  function more() {
    loadBatch(state.batch + 1);
    state.filter = { cat: '全部', price: 'all', high: false };
    renderFilters(); layoutDeck(); renderPanels(); entrance(true);
    toast('已载入新一批 · ' + state.items.length + ' 件', '#fff');
  }
  function reset() {
    state.byId = {}; state.pool = []; state.rejected = []; state.later = []; state.history = []; state.decided = {};
    state.filter = { cat: '全部', price: 'all', high: false };
    loadBatch(0);
    order.forEach(function (el) { el.dataset.id = ''; });
    renderFilters(); layoutDeck(); renderPanels(); entrance(true);
    $('toast').classList.remove('show');
  }
  function entrance(short) {
    if (reduced.matches) return;
    var lift = [3, 2, 1];
    lift.forEach(function (pos, i) {
      var el = order[pos]; if (!el || el.hidden) return;
      el.classList.add('no-trans');
      el.animate([
        { transform: 'translateY(40px) ' + STATE_T[pos] + ' rotate(' + (pos % 2 ? -6 : 6) + 'deg)', opacity: 0 },
        { transform: STATE_T[pos], opacity: 1 }
      ], { duration: 600, delay: i * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })
        .finished.finally(function () { el.classList.remove('no-trans'); });
    });
    var t = order[0];
    if (t && !t.hidden) {
      t.classList.add('no-trans');
      t.animate([{ transform: 'scale(.92)', opacity: 0 }, { transform: STATE_T[0], opacity: 1 }],
        { duration: 700, delay: short ? 200 : 300, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })
        .finished.finally(function () { t.classList.remove('no-trans'); });
    }
  }

  function init() {
    for (var i = 0; i < 4; i++) { var el = makeCard(); els.push(el); deck.appendChild(el); }
    order = els.slice();
    loadBatch(0);
    document.querySelectorAll('.fu').forEach(function (el, i) { el.style.setProperty('--i', i % 8); });
    document.querySelectorAll('.act').forEach(function (el, i) { el.style.setProperty('--i', i); });
    $('app').classList.add('boot');
    renderFilters(); layoutDeck(); renderPanels();
    entrance(false);
    setTimeout(function () { $('app').classList.remove('boot'); }, 1800);
  }
  init();

  window.App = {
    state: state,
    decide: function (dir) { return decide({ left: 'left', right: 'right', up: 'up', reject: 'left', pool: 'right', later: 'up' }[dir] || dir); },
    undo: undo, reset: reset, more: more,
    get top() { return order[0] && !order[0].hidden ? order[0].dataset.id : null; }
  };
})();
