(function () {
'use strict';
var T = window.TALK, Q = window.QUESTIONS || {};
var params = new URLSearchParams(location.search);
var ROOM = params.get('remote');
var isRemote = !!ROOM;
if (params.get('broker')) T.brokers = [params.get('broker')];
var $ = function (id) { return document.getElementById(id); };

/* ---------- 步骤表 ---------- */
var QMODE = window.TALK_MODE === 'q';
if (QMODE) {
  T.topic = T.topic + 'q';
  T.slides = [{ k: 'cover', sec: 0, plate: 'ranunculus', pm: 'side', min: 0.3, kick: 'Cover', qcover: true,
    notes: '大家好，下面讲我们组出的 26 道题。每道题先看题，再<b>随机抽学号</b>回答，最后公布答案。' }]
    .concat(T.slides.filter(function (s) { return s.k === 'q'; }))
    .concat([{ k: 'end', sec: 5, plate: 'anemone', pm: 'side', min: 0.2, kick: 'Finis', notes: '谢谢大家。' }]);
}
var S = T.slides;
S.forEach(function (s) {
  if (s.k === 'q') {
    var q = Q[s.id];
    s.q = q;
    s.frags = 2;
    s.pm = 'none';
    var base = { TF: .35, MCQ: .45, BF: .35, TE: .6, ESSAY: 1.0 }[q.type] || .5;
    s.min = s.min || base;
    s.kick = 'Quaestio · ' + q.typeName + ' ' + q.num;
    s.acts = [{ id: 'ans', label: '大屏显示答案' }];
    if (q.type === 'ESSAY' || q.type === 'TE') s.acts.push({ id: 'hlkey', label: '高亮讲解（答题关键词）' });
  }
  s.frags = s.frags || 0;
  s.acts = s.acts || [];
});
var STEPS = [];
S.forEach(function (s, i) { for (var f = 0; f <= s.frags; f++) STEPS.push({ s: i, f: f }); });
var planStart = []; var acc = 0;
S.forEach(function (s, i) { planStart[i] = acc; acc += s.min || .5; });

/* ---------- 屏幕常亮 ---------- */
var wakeOk = null, wl = null;
var vidFb = null;
function wakeFallback() {
  // 不支持 Wake Lock 的浏览器：循环播放一个看不见的静音视频，防止息屏
  try {
    if (!vidFb) {
      var c = document.createElement('canvas'); c.width = c.height = 2;
      var g = c.getContext('2d'); var t = 0;
      setInterval(function () { g.fillStyle = (t++ % 2) ? '#000' : '#010101'; g.fillRect(0, 0, 2, 2); }, 1000);
      vidFb = document.createElement('video');
      vidFb.muted = true; vidFb.playsInline = true; vidFb.setAttribute('playsinline', ''); vidFb.loop = true;
      vidFb.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0.01;pointer-events:none;left:0;top:0';
      vidFb.srcObject = c.captureStream(1);
      document.body.appendChild(vidFb);
    }
    var p = vidFb.play(); if (p && p.then) p.then(function () { if (wakeOk !== true) { wakeOk = 'fb'; onWake(); } }).catch(function () {});
  } catch (e) {}
}
function wake() {
  if (!('wakeLock' in navigator)) { wakeOk = false; onWake(); wakeFallback(); return; }
  if (wl && !wl.released) return;
  navigator.wakeLock.request('screen').then(function (l) {
    wl = l; wakeOk = true; onWake();
    l.addEventListener('release', function () { wakeOk = false; onWake(); });
  }).catch(function () { wakeOk = false; onWake(); wakeFallback(); });
}
var onWake = function () {};
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') wake(); });
['click', 'keydown', 'touchend'].forEach(function (e) { document.addEventListener(e, wake, { passive: true }); });

/* ---------- 中继 ---------- */
var clients = [], seen = {}, connCount = 0, onMsg = function () {}, onConn = function () {};
function relay(subTopic) {
  if (!window.mqtt || location.protocol === 'file:' && !isRemote && !navigator.onLine) { onConn(); return; }
  T.brokers.forEach(function (url) {
    var c;
    try {
      c = mqtt.connect(url, { clientId: 'lt' + Math.random().toString(16).slice(2, 10), clean: true, connectTimeout: 8000, reconnectPeriod: 3000, keepalive: 30 });
    } catch (e) { return; }
    c._ok = false;
    c.on('connect', function () { c._ok = true; c.subscribe(subTopic, { qos: 0 }); upd(); onConn(true); });
    c.on('close', function () { if (c._ok) { c._ok = false; upd(); } });
    c.on('offline', function () { c._ok = false; upd(); });
    c.on('error', function () {});
    c.on('message', function (t, buf) {
      var m; try { m = JSON.parse(buf.toString()); } catch (e) { return; }
      if (!m || typeof m !== 'object' || !m.i || seen[m.i]) return;
      seen[m.i] = 1; onMsg(m);
    });
    clients.push(c);
  });
  function upd() { connCount = clients.filter(function (c) { return c._ok; }).length; onConn(); }
}
function send(topic, obj) {
  obj.i = Math.random().toString(36).slice(2, 11);
  var s = JSON.stringify(obj);
  clients.forEach(function (c) { if (c._ok) c.publish(topic, s, { qos: 0, retain: false }); });
}

function fmtT(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
function pad(n) { return ('0' + n).slice(-2); }
function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

if (isRemote) remote(); else screen();

/* =====================================================================
   大屏
   ===================================================================== */
function screen() {
  $('screen').hidden = false;
  var stage = $('stage'), slideEl = $('slide');
  var room = sessionStorage.getItem('lt.room');
  if (!room) {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; room = '';
    for (var i = 0; i < 4; i++) room += A[Math.floor(Math.random() * A.length)];
    sessionStorage.setItem('lt.room', room);
  }
  var base = T.topic + '/' + room;
  var cur = -1, curSlide = -1, acts = {}, qrOn = false, t0 = null;

  /* 抽签 */
  var today = new Date().toDateString();
  var DR = {};
  try { localStorage.removeItem('lt.draw'); DR = JSON.parse(sessionStorage.getItem('lt.draw' + (QMODE ? 'q' : '')) || '{}'); } catch (e) {}
  if (DR.day !== today) DR = { day: today, map: {}, used: [] };
  var cfg = {};
  try { cfg = JSON.parse(localStorage.getItem('lt.cfg') || 'null') || {}; } catch (e) {}
  cfg.from = cfg.from || T.students.from; cfg.to = cfg.to || T.students.to;
  if (!cfg.exclude) cfg.exclude = T.students.exclude.slice();
  function saveDR() { sessionStorage.setItem('lt.draw' + (QMODE ? 'q' : ''), JSON.stringify(DR)); }
  function pool(all) {
    var p = [];
    for (var n = cfg.from; n <= cfg.to; n++) if (cfg.exclude.indexOf(n) < 0 && (all || DR.used.indexOf(n) < 0)) p.push(n);
    return p;
  }
  function pick() {
    var p = pool(false); if (!p.length) p = pool(true);
    if (!p.length) return null;
    return p[Math.floor(Math.random() * p.length)];
  }

  /* 缩放 */
  function fit() {
    var k = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = 'translate(' + (-800 * k) + 'px,' + (-450 * k) + 'px) scale(' + k + ')';
  }
  addEventListener('resize', fit); fit();

  /* 进度条 */
  var segs = T.secs.map(function (name, si) {
    var n = S.filter(function (s) { return s.sec === si; }).reduce(function (a, s) { return a + (s.min || .5); }, 0);
    var d = document.createElement('div'); d.className = 'seg'; if (!n) d.style.display = 'none'; d.style.setProperty('--w', Math.max(n, .6));
    d.innerHTML = '<i></i>'; d.title = name; $('prog').appendChild(d); return d;
  });
  $('pgAll').textContent = pad(S.length);

  /* 版画 */
  var pA = $('plateA'), pB = $('plateB'), pFront = pA, curPlate = '';
  var PLATE_NAMES = { ranunculus: 'Ranunculus Asiaticus', iris: 'Iris', aloe: 'Aloë', sunflower: 'Flos Solis', tulip: 'Tulipa', lily: 'Lilium album', rose: 'Rosa', martagon: 'Lilium Martagon', narcissus: 'Narcissus', crown: 'Corona Imperialis', peony: 'Paeonia', columbine: 'Aquilegia', carnation: 'Caryophyllus', marigold: 'Calendula', anemone: 'Anemone' };
  function setPlate(name, mode) {
    stage.dataset.plate = mode || 'side';
    if (!name || name === 'none' || name === curPlate) return;
    curPlate = name;
    var back = pFront === pA ? pB : pA;
    back.onload = function () { back.classList.add('show'); pFront.classList.remove('show'); pFront = back; };
    back.src = (window.PLATE_DATA && PLATE_DATA[name]) || 'assets/img/plate-' + name + '.webp';
    $('pcap').textContent = PLATE_NAMES[name] || '';
  }

  /* 渲染 */
  function qHTML(s) {
    var q = s.q, h = '<div class="q' + (q.type === 'ESSAY' ? ' long-ans' : '') + '"><div class="ql">';
    h += '<div class="kick">' + esc(s.kick) + '</div>';
    var stem = q.stem;
    if (q.type === 'BF') stem = stem.replace(/_{3,}/, '<span class="blank" data-blank>' + q.answer.replace(/\s*\(.*\)/, '') + '</span>');
    if (q.type === 'TE') h += '<div class="small" style="font-family:var(--sc);letter-spacing:.06em">Term Explanation · 术语解释</div><div class="stem" style="font-size:54px;font-family:var(--disp)">' + stem + '</div>';
    else h += '<div class="stem' + (q.stem.length > 190 ? ' long' : '') + '">' + stem + q.dlg.map(function (d) { return '<span class="dlg">' + d + '</span>'; }).join('') + '</div>';
    if (q.type === 'TF') h += '<div class="tf"><div data-o="True">True</div><div data-o="False">False</div></div>';
    if (q.type === 'MCQ') h += '<div class="opts">' + q.opts.map(function (o, i) { return '<div data-o="' + 'ABCD'[i] + '"><b>' + 'ABCD'[i] + '.</b>' + o + '</div>'; }).join('') + '</div>';
    var av;
    if (q.type === 'MCQ') av = '<div class="av">' + q.answer + ' · ' + q.opts['ABCD'.indexOf(q.answer.trim()[0])] + '</div>';
    else if (q.alist.length) av = '<div class="av long"><ul>' + q.alist.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    else if (q.type === 'TE') av = '<div class="av long">' + keyify(q.answer, q.id) + '</div>';
    else av = '<div class="av">' + q.answer + '</div>';
    if (q.alist.length) av = av.replace(/<li>/g, '<li>');
    var ax = q.zx ? '<div class="ax' + (q.type === 'ESSAY' || q.type === 'TE' ? ' hl-t" data-act="hlkey' : '') + '"><span class="axl">讲解</span>' + q.zx + '</div>' : '';
    h += '<div class="ans" data-ans><div class="al">Answer</div>' + av + ax + '</div>';
    h += '</div><div class="draw"><div class="qid">' + q.id + '</div><div class="medal" id="medal"><span class="num wait" id="mnum">?</span></div><div class="lab" id="mlab">Sors · 随机抽号</div><div class="lab2" id="mlab2">按“下一步”抽学号</div></div></div>';
    return h;
  }
  var KEYS = { TE1: ['defining properties', 'animal communication'], TE2: ['no natural relationship', 'levels', 'convention'], TE3: ['two levels', 'primary', 'secondary', 'meaningless'], TE4: ['not present', 'immediate stimulus control', 'stimulus-free'], TE5: ['social interaction', 'without involving any factual content', 'channel of communication is open'] };
  function keyify(txt, id) {
    (KEYS[id] || []).forEach(function (k) { txt = txt.replace(k, '<mark class="hl-k">' + k + '</mark>'); });
    return txt;
  }

  function mindHTML(s) {
    return '<div class="kick">' + esc(s.kick) + '</div><h1>' + s.title + '</h1><div class="mind" data-act="' + s.act + '" data-actcls="open"><svg></svg></div>' + (s.foot ? '<p class="small" style="margin-top:4px">' + s.foot + '</p>' : '');
  }
  function layoutMind(el, m) {
    var W = 1408, H = 540, svg = el.querySelector('svg'), nb = m.branches.length;
    var colW = W / nb, paths = '';
    function node(cls, x, y, html) {
      var d = document.createElement('div'); d.className = 'node ' + cls; d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = html; el.appendChild(d); return d;
    }
    var rx = W / 2, ry = 34;
    node('root', rx, ry, esc(m.root));
    m.branches.forEach(function (b, bi) {
      var bx = colW * (bi + .5), by = 150;
      var bn = node('br', bx, by, esc(b.t) + (b.en ? '<span class="en">' + esc(b.en) + '</span>' : ''));
      paths += '<path d="M' + rx + ' ' + (ry + 30) + ' C ' + rx + ' ' + (ry + 80) + ',' + bx + ' ' + (by - 80) + ',' + bx + ' ' + (by - 34) + '"/>';
      var step = Math.min(50, (H - 260) / Math.max(b.leaves.length - 1, 1));
      var trunk = bx - bn.offsetWidth / 2 + 18, lastY = by;
      var lx = trunk + 30;
      b.leaves.forEach(function (l, li) {
        var ly = 240 + li * step;
        var n = node('leaf', 0, ly, /[\u4e00-\u9fff]/.test(l) ? esc(l) : '<i class="en">' + esc(l) + '</i>');
        n.style.left = (lx + n.offsetWidth / 2) + 'px';
        n.style.transitionDelay = (li * 40 + bi * 60) + 'ms';
        paths += '<path class="lf" d="M' + trunk + ' ' + ly + ' L ' + lx + ' ' + ly + '"/>';
        lastY = ly;
      });
      if (b.leaves.length) paths += '<path class="lf" d="M' + trunk + ' ' + (by + bn.offsetHeight / 2) + ' L ' + trunk + ' ' + lastY + '"/>';
    });
    svg.innerHTML = paths;
  }
  function render(si) {
    var s = S[si];
    var h = '';
    if (s.k === 'cover') {
      h = '<div class="cover"><div class="orn"></div><div class="capn">Capitulum I</div><h1>第一章 · 1.1–1.5</h1><div class="ent">Invitations to Linguistics</div>' +
        '<div class="meta">为什么学语言 · 语言是什么 · <b>识别特征</b> · 起源 · <b>功能</b><br>知识梳理 + 26 道题 · 随机抽学号作答</div>' +
        '<div class="hint"><kbd>→</kbd> 下一步　<kbd>←</kbd> 上一步　<kbd>F</kbd> 全屏　<kbd>Q</kbd> 二维码　<kbd>S</kbd> 抽号设置　<kbd>D</kbd> 重抽</div></div>';
      if (s.qcover) h = h.replace('知识梳理 + 26 道题 · 随机抽学号作答', '<b>题目讲解</b> · 26 道题 · 随机抽学号作答').replace('为什么学语言 · 语言是什么 · <b>识别特征</b> · 起源 · <b>功能</b><br>', 'True or False · Multiple Choice · Blank Filling · Term Explanation · Essay<br>');
    } else if (s.k === 'end') {
      h = '<div class="cover"><div class="capn">Finis</div><h1>谢谢大家</h1><div class="ent">Invitations to Linguistics · 1.1–1.5</div><div class="endorn"></div></div>';
    } else if (s.k === 'q') h = qHTML(s);
    else if (s.k === 'mind') h = mindHTML(s);
    else h = '<div class="kick">' + esc(s.kick) + '</div>' + s.html;
    slideEl.innerHTML = h;
    if (s.k === 'mind') layoutMind(slideEl.querySelector('.mind'), s.mind);
    setPlate(s.plate, s.pm);
    $('kickFoot').textContent = s.kick || '';
  }

  function applyFrag(si, f) {
    var s = S[si];
    slideEl.querySelectorAll('[data-f]').forEach(function (e) { e.classList.toggle('vis', +e.dataset.f <= f); });
    slideEl.querySelectorAll('[data-lit]').forEach(function (e) { e.classList.toggle(e.classList.contains('cell') || e.closest('.utt') ? (e.closest('.utt') ? 'on' : 'lit') : 'lit', +e.dataset.lit === f); });
    applyActs(si);
    if (s.k === 'q') qState(si, f);
  }
  function applyActs(si) {
    var a = acts[si] || {};
    slideEl.querySelectorAll('[data-act]').forEach(function (e) {
      e.classList.toggle(e.dataset.actcls || 'on', !!a[e.dataset.act]);
    });
    if (S[si].k === 'q') qState(si, STEPS[cur].f);
  }

  /* 题目页状态 */
  var rolling = null;
  function qState(si, f) {
    var s = S[si], q = s.q, a = acts[si] || {};
    var show = f >= 2 || a.ans;
    var qbox = slideEl.querySelector('.q'); if (qbox) qbox.classList.toggle('showans', !!show);
    var ansEl = slideEl.querySelector('[data-ans]');
    if (ansEl) ansEl.classList.toggle('on', !!show);
    slideEl.querySelectorAll('[data-o]').forEach(function (o) {
      var key = q.answer.trim().split(/\s/)[0].replace(/[^A-Za-z]/g, '');
      var right = o.dataset.o === key;
      o.classList.toggle('right', !!show && right); o.classList.toggle('wrong', !!show && !right);
    });
    var b = slideEl.querySelector('[data-blank]'); if (b) b.classList.toggle('fill', !!show);
    slideEl.querySelectorAll('.hl-k').forEach(function (k) { k.style.background = a.hlkey ? '' : 'none'; });
    var medal = $('medal'); if (!medal) return;
    if (f >= 1) {
      if (DR.map[q.id] == null) doDraw(q.id, true);
      else if (!rolling) showNum(DR.map[q.id], false);
    } else if (!rolling) {
      $('mnum').textContent = DR.map[q.id] != null ? DR.map[q.id] : '?';
      $('mnum').className = 'num' + (DR.map[q.id] != null ? '' : ' wait');
      $('mlab2').textContent = DR.map[q.id] != null ? '已抽过，按 D 重抽' : '按“下一步”抽学号';
    }
  }
  function showNum(n, anim) {
    var medal = $('medal'); if (!medal) return;
    $('mnum').className = 'num'; $('mnum').textContent = n == null ? '—' : n;
    $('mlab').textContent = 'Respondeat · 请这位同学回答';
    $('mlab2').textContent = n == null ? '' : n + ' 号';
    medal.classList.remove('rolling');
    if (anim) { medal.classList.remove('landed'); void medal.offsetWidth; medal.classList.add('landed'); }
  }
  function doDraw(qid, first) {
    var old = DR.map[qid];
    if (old != null && !first) { DR.used = DR.used.filter(function (x) { return x !== old; }); }
    var n = pick();
    DR.map[qid] = n; if (n != null && DR.used.indexOf(n) < 0) DR.used.push(n);
    if (old != null && !first && DR.used.indexOf(old) < 0) DR.used.push(old); // 缺席的号也算用过
    saveDR();
    var medal = $('medal');
    if (!medal) { broadcast(); return; }
    if (rolling) clearTimeout(rolling);
    medal.classList.add('rolling'); medal.classList.remove('landed');
    var p = pool(true), t = 0, delay = 45, mnum = $('mnum');
    $('mlab').textContent = 'Sors · 抽号中…'; $('mlab2').textContent = '';
    mnum.className = 'num';
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function tick() {
      if (!$('medal') || reduce || t > 1300) { rolling = null; showNum(n, true); broadcast(); return; }
      mnum.textContent = p[Math.floor(Math.random() * p.length)];
      t += delay; delay *= 1.12;
      rolling = setTimeout(tick, delay);
    })();
    broadcast();
  }

  /* 跳转 */
  function go(n, fromRemote) {
    n = Math.max(0, Math.min(STEPS.length - 1, n | 0));
    if (n === cur) { broadcast(); return; }
    var st = STEPS[n];
    if (t0 === null && n > 0) t0 = Date.now();
    var prevSlide = curSlide;
    cur = n;
    if (st.s !== prevSlide) {
      curSlide = st.s;
      if (rolling) { clearTimeout(rolling); rolling = null; }
      if (prevSlide === -1) { render(st.s); applyFrag(st.s, st.f); }
      else {
        slideEl.classList.add('out');
        var target = st.s;
        setTimeout(function () {
          if (curSlide !== target) return;
          render(target);
          slideEl.classList.remove('out'); slideEl.classList.add('pre');
          applyFrag(target, STEPS[cur].f);
          void slideEl.offsetWidth; slideEl.classList.remove('pre');
        }, 380);
      }
    } else applyFrag(st.s, st.f);
    $('pgNow').textContent = pad(st.s + 1);
    var sec = S[st.s].sec;
    segs.forEach(function (d, i) {
      var inSec = S.map(function (s, k) { return k; }).filter(function (k) { return S[k].sec === i; });
      var done = inSec.filter(function (k) { return k <= st.s; }).length;
      d.querySelector('i').style.width = (inSec.length ? done / inSec.length * 100 : 0) + '%';
      d.classList.toggle('on', i === sec);
    });
    if (n > 0 && qrOn && !fromRemote) toggleQR(false);
    if (fromRemote && qrOn) toggleQR(false);
    
    broadcast();
  }
  function act(id) {
    var a = acts[curSlide] = acts[curSlide] || {};
    a[id] = !a[id];
    applyActs(curSlide);
    broadcast();
  }

  function broadcast() {
    if (cur < 0) return;
    var s = S[curSlide], a = acts[curSlide] || {};
    send(base + '/s', { t: 'state', step: cur, acts: Object.keys(a).filter(function (k) { return a[k]; }), drawn: s.k === 'q' ? (DR.map[s.id] != null ? DR.map[s.id] : null) : null, el: t0 ? Date.now() - t0 : 0 });
  }

  /* 二维码 */
  function remoteURL() { return location.href.split('?')[0].split('#')[0] + '?remote=' + room + (params.get('broker') ? '&broker=' + encodeURIComponent(params.get('broker')) : ''); }
  function drawQR() {
    $('room').textContent = room;
    if (location.protocol === 'file:') {
      $('qrImg').innerHTML = '<div class="warn">这是本地文件，手机打不开。<br>要遥控请用网址打开本页。<br>键盘翻页照常可用。</div>';
      return;
    }
    try {
      var qr = qrcode(0, 'M'); qr.addData(remoteURL()); qr.make();
      $('qrImg').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true }).replace('<svg ', '<svg fill="#351903" ');
    } catch (e) { $('qrImg').textContent = remoteURL(); }
  }
  function toggleQR(v) { qrOn = v === undefined ? !qrOn : v; $('qr').hidden = !qrOn; }

  /* 设置 */
  function openSettings() {
    $('sFrom').value = cfg.from; $('sTo').value = cfg.to; $('sEx').value = cfg.exclude.join(', ');
    $('settings').hidden = false;
  }
  $('sSave').onclick = function () {
    cfg.from = parseInt($('sFrom').value, 10) || 1; cfg.to = parseInt($('sTo').value, 10) || cfg.from;
    cfg.exclude = $('sEx').value.split(/[,，\s]+/).map(function (x) { return parseInt(x, 10); }).filter(function (x) { return !isNaN(x); });
    localStorage.setItem('lt.cfg', JSON.stringify(cfg)); $('settings').hidden = true; toast('已保存：' + cfg.from + '–' + cfg.to + (cfg.exclude.length ? '，不抽 ' + cfg.exclude.join('、') : ''));
  };
  $('sClose').onclick = function () { $('settings').hidden = true; };
  var tt; function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(function () { $('toast').hidden = true; }, 2600); }

  /* 键盘 */
  document.addEventListener('keydown', function (e) {
    if (!$('settings').hidden) { if (e.key === 'Escape') $('settings').hidden = true; return; }
    var k = e.key;
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); go(cur + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') { e.preventDefault(); go(cur - 1); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(STEPS.length - 1);
    else if (k === 'f' || k === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); else document.exitFullscreen(); }
    else if (k === 'q' || k === 'Q') toggleQR();
    else if (k === 's' || k === 'S') openSettings();
    else if ((k === 'd' || k === 'D') && S[curSlide].k === 'q') doDraw(S[curSlide].id, false);
    else if (k === 'a' || k === 'A') { if (S[curSlide].acts.length) act(S[curSlide].acts[0].id); }
    else if (k === 'r' || k === 'R') { DR = { day: today, map: {}, used: [] }; saveDR(); acts = {}; applyFrag(curSlide, STEPS[cur].f); toast('已清空抽号记录'); broadcast(); }
    else if (/^[1-9]$/.test(k)) { var ac = S[curSlide].acts[+k - 1]; if (ac) act(ac.id); }
  });
  stage.addEventListener('click', function (e) {
    if (e.target.closest('.qr,.settings,button,input')) return;
    go(cur + (e.clientX < innerWidth * .25 ? -1 : 1));
  });
  var idleT; document.addEventListener('mousemove', function () { $('screen').classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(function () { $('screen').classList.add('idle'); }, 2500); });

  /* 遥控 */
  onMsg = function (m) {
    if (m.t === 'go' && typeof m.step === 'number' && isFinite(m.step)) go(m.step, true);
    else if (m.t === 'act' && typeof m.id === 'string' && m.id.length < 30) { if (qrOn) toggleQR(false); act(m.id); }
    else if (m.t === 'redraw' && S[curSlide].k === 'q') doDraw(S[curSlide].id, false);
    else if (m.t === 'hello') { if (qrOn && cur > 0) toggleQR(false); broadcast(); }
    else if (m.t === 'timer') { t0 = Date.now(); broadcast(); }
    else if (m.t === 'reset') { DR = { day: today, map: {}, used: [] }; saveDR(); acts = {}; t0 = null; if (cur === 0) applyFrag(0, 0); else go(0); toast('已清空：抽号记录、答案、高亮、计时'); broadcast(); }
  };
  onConn = function () { $('dot').className = 'dot' + (connCount ? ' on' : ''); };
  relay(base + '/c');
  function sendState() { broadcast(); }
  setInterval(sendState, 5000);

  drawQR();
  var start = parseInt(params.get('s'), 10);
  go(isNaN(start) ? 0 : start);
  if (cur === 0) toggleQR(true);
  wake();
}

/* =====================================================================
   手机遥控
   ===================================================================== */
function remote() {
  $('remote').hidden = false;
  if (QMODE) { var tEl = $('rEl').parentNode; tEl.lastChild.textContent = ' / 约 ' + Math.round(acc) + ' 分钟'; }
  document.title = '遥控 · ' + ROOM;
  var base = T.topic + '/' + ROOM;
  var step = 0, st = null, lastSeen = 0, elBase = 0, elAt = 0, curActs = [];

  // 动作按钮容器
  var actsBox = document.createElement('div'); actsBox.className = 'r-acts'; actsBox.id = 'rActs';
  $('rNotesCard').parentNode.insertBefore(actsBox, $('rNotesCard'));

  function status() {
    var live = clients.some(function (c) { return c._ok; });
    var fresh = Date.now() - lastSeen < 12000;
    $('rDot').className = 'dot' + (live && fresh ? ' on' : live ? ' half' : '');
    var w = wakeOk === true ? ' · 常亮✓' : wakeOk === 'fb' ? ' · 常亮(备用)' : wakeOk === false ? ' · 常亮✗' : '';
    $('rStatus').textContent = (live ? (fresh ? '已连接大屏 · 房间 ' + ROOM : '已连中继，等大屏… 房间 ' + ROOM) : '连接中… 房间 ' + ROOM) + w;
  }
  onWake = status;
  onConn = status;
  onMsg = function (m) {
    if (m.t !== 'state' || typeof m.step !== 'number') return;
    lastSeen = Date.now();
    // 刚按过翻页：在大屏确认之前，忽略旧状态，免得连按时被拉回去
    if (pending !== null) {
      if (m.step === pending) pending = null;
      else if (Date.now() - pendingAt < 2500) { status(); return; }
      else pending = null;
    }
    st = m;
    step = Math.max(0, Math.min(STEPS.length - 1, m.step | 0));
    curActs = Array.isArray(m.acts) ? m.acts : [];
    if (typeof m.el === 'number') { elBase = m.el; elAt = Date.now(); }
    draw(); status();
  };
  relay(base + '/s');
  var helloT = setInterval(function () { send(base + '/c', { t: 'hello' }); }, 2500);
  setTimeout(function () { send(base + '/c', { t: 'hello' }); }, 600);

  var pending = null, pendingAt = 0;
  function go(n) {
    n = Math.max(0, Math.min(STEPS.length - 1, n));
    step = n; pending = n; pendingAt = Date.now(); draw();
    send(base + '/c', { t: 'go', step: n });
    if (navigator.vibrate) navigator.vibrate(12);
  }
  $('rNext').onclick = function () { go(step + 1); };
  $('rPrev').onclick = function () { go(step - 1); };
  $('rRedraw').onclick = function () { send(base + '/c', { t: 'redraw' }); };

  // 讲稿上左右滑动翻页
  var sx = null, sy = null;
  $('rNotesCard').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('rNotesCard').addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) go(step + (dx < 0 ? 1 : -1));
    sx = null;
  }, { passive: true });

  // 目录
  $('rMenu').onclick = function () {
    var ol = $('rListOl'); ol.innerHTML = '';
    S.forEach(function (s, i) {
      var li = document.createElement('li');
      var first = STEPS.findIndex(function (x) { return x.s === i; });
      li.className = (STEPS[step].s === i ? 'cur ' : '') + (s.k === 'q' ? 'qq' : '');
      li.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="t">' + esc(s.k === 'q' ? s.q.id + ' · ' + s.q.stem.replace(/<[^>]+>/g, '').slice(0, 40) : (s.kick || '') + ' ' + (s.title || titleOf(s))) + '</span><span class="mm">' + fmtT(planStart[i] * 60000) + '</span>';
      li.onclick = function () { $('rList').hidden = true; go(first); };
      ol.appendChild(li);
    });
    $('rList').hidden = false;
    var c = ol.querySelector('.cur'); if (c) c.scrollIntoView({ block: 'center' });
  };
  $('rListX').onclick = function () { $('rList').hidden = true; };
  $('rReset').onclick = function () { $('rList').hidden = true; send(base + '/c', { t: 'reset' }); step = 0; pending = 0; pendingAt = Date.now(); curActs = []; draw(); };

  function titleOf(s) {
    if (s.title) return s.title;
    if (s.k === 'cover') return '封面';
    if (s.k === 'end') return '结束';
    var m = (s.html || '').match(/<h1>([\s\S]*?)<\/h1>/);
    return m ? m[1].replace(/<br>/g, ' ').replace(/<[^>]+>/g, '') : '';
  }

  var lastSlide = -1;
  function draw() {
    var p = STEPS[step], s = S[p.s];
    $('rNow').textContent = pad(p.s + 1); $('rAll').textContent = pad(S.length);
    $('rFrag').textContent = s.frags ? '第 ' + (p.f + 1) + '/' + (s.frags + 1) + ' 步' + (s.k === 'q' ? ' · ' + ['看题', '抽号', '公布答案'][p.f] : '') : '';
    $('rKick').textContent = s.kick || '';
    $('rTitle').innerHTML = s.k === 'q' ? s.q.id + ' · ' + s.q.typeName : titleOf(s);
    $('rPrev').disabled = step === 0; $('rNext').disabled = step === STEPS.length - 1;
    $('rNext').textContent = step === STEPS.length - 1 ? '已到最后' : nextLabel(step + 1);
    // 抽号
    $('rDraw').hidden = s.k !== 'q';
    if (s.k === 'q') $('rDrawn').textContent = st && st.drawn != null && STEPS[st.step].s === p.s ? st.drawn + ' 号' : '—';
    // 动作按钮
    actsBox.innerHTML = '';
    s.acts.forEach(function (a, i) {
      var b = document.createElement('button');
      var on = curActs.indexOf(a.id) >= 0;
      b.className = on ? 'on' : '';
      b.innerHTML = esc(a.label) + '<span class="ck">' + (on ? '已打开' : '点一下') + '</span>';
      b.onclick = function () {
        send(base + '/c', { t: 'act', id: a.id });
        var k = curActs.indexOf(a.id); if (k >= 0) curActs.splice(k, 1); else curActs.push(a.id);
        draw(); if (navigator.vibrate) navigator.vibrate(10);
      };
      actsBox.appendChild(b);
    });
    actsBox.hidden = !s.acts.length;
    // 答案（先于大屏）
    if (s.k === 'q') {
      var q = s.q, h = '<span class="k">Answer · 答案</span>';
      if (q.type === 'MCQ') h += '<div class="a">' + q.answer + ' · ' + q.opts['ABCD'.indexOf(q.answer.trim()[0])] + '</div>';
      else if (q.alist.length) h += '<ul>' + q.alist.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
      else h += '<div class="a"' + (q.answer.length > 60 ? ' style="font-weight:400;font-size:17px;color:var(--ink)"' : '') + '>' + q.answer + '</div>';
      if (q.zx) h += '<div class="x">' + q.zx + '</div>';
      $('rAns').innerHTML = h; $('rAns').hidden = false;
      var stemTxt = '<p class="en" style="font-family:var(--en)">' + q.stem + (q.dlg.length ? '<br>' + q.dlg.join('<br>') : '') + (q.opts.length ? '<br>' + q.opts.map(function (o, i) { return 'ABCD'[i] + '. ' + o; }).join('　') : '') + '</p>';
      $('rNotes').innerHTML = stemTxt + '<p><span class="cue">流程</span>读题 → 下一步抽号，请同学回答 → 下一步公布答案（或点上面“大屏显示答案”）。有人缺席点“重抽”。</p>';
    } else {
      $('rAns').hidden = true;
      $('rNotes').innerHTML = s.notes || '';
    }
    if (p.s !== lastSlide) { $('rNotesCard').scrollTop = 0; window.scrollTo(0, 0); lastSlide = p.s; }
    tick();
  }
  function nextLabel(n) {
    var p = STEPS[n], s = S[p.s];
    if (p.s === STEPS[step].s) return s.k === 'q' ? (p.f === 1 ? '下一步：抽号' : '下一步：公布答案') : '下一步';
    return '下一页' + (s.k === 'q' ? '：' + s.q.id : '');
  }
  function tick() {
    var el = elAt ? elBase + (Date.now() - elAt) : 0;
    $('rEl').textContent = fmtT(el);
    var plan = planStart[STEPS[step].s] * 60000;
    var d = el - plan;
    var pace = $('rPace');
    if (!el) { pace.textContent = '翻到第 2 页开始计时'; pace.className = ''; }
    else if (Math.abs(d) < 30000) { pace.textContent = '进度正好'; pace.className = 'ahead'; }
    else if (d > 0) { pace.textContent = '慢了 ' + fmtT(d); pace.className = 'behind'; }
    else { pace.textContent = '快了 ' + fmtT(-d); pace.className = 'ahead'; }
  }
  setInterval(function () { tick(); status(); }, 1000);
  draw(); status(); wake();
}
})();
