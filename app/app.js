/* ===========================================================
   CFA L1 学习台 · app.js  (纯本地，无网络请求)
   =========================================================== */
(function () {
'use strict';

var D = window.CFA_DATA;
if (!D) {
  document.body.innerHTML = '<div style="padding:48px;font:16px/1.8 system-ui">数据未加载：请确认 app/data.js 与 index.html 在同一个文件夹。</div>';
  return;
}

/* ---------------- 基础工具 ---------------- */
var $ = function (s) { return document.querySelector(s); };
var WK = '日一二三四五六';
var ROOT = (function () {
  try {
    var p = decodeURIComponent(location.pathname);          // /E:/.../app/index.html
    if (/\/app\/[^\/]*$/.test(p)) return p.replace(/\/app\/[^\/]*$/, '/').replace(/^\//, '');
  } catch (e) { }
  return 'E:/AI日常工作区/CFA学习平台/';
})();
var LS = 'cfa.l1.demo.v1';
var pad = function (n) { return String(n).padStart(2, '0'); };
var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
function parseISO(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function todayISO() { return iso(new Date()); }
function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return iso(d); }
function diffDays(to) { return Math.round((parseISO(to) - parseISO(todayISO())) / 86400000); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
function fileUrl(rel, page) { return '../' + encodeURI(rel) + (page ? '#page=' + page : ''); }
function fmtDate(s) { var d = parseISO(s); return (d.getMonth() + 1) + '月' + d.getDate() + '日 周' + WK[d.getDay()]; }
function weekStart(s) { var d = parseISO(s); var w = d.getDay(); d.setDate(d.getDate() - (w === 0 ? 6 : w - 1)); return iso(d); }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

var ICON = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8.5 15.5h3"/></svg>',
  bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6.5h16M4 12h16M4 17.5h10"/></svg>',
  wrong: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7.8v5.2M12 16.4v.4"/></svg>',
  plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7l5-3 6 3 5-3v13l-5 3-6-3-5 3z"/><path d="M9 4v13M15 7v13"/></svg>',
  progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>',
  garden: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5c-4.2 0-7-2.9-7-6.9C5 9.7 8.1 7 12 7s7 2.7 7 6.6c0 4-2.8 6.9-7 6.9z"/><path d="M12 7c0-2.2 1.3-3.9 3.4-4.6M12 7c0-2.2-1.3-3.9-3.4-4.6M12 7v2.2"/></svg>',
  materials: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8a2 2 0 012-2h4l2 2h8a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4.5 12.5l4.5 4.5L19.5 6.5"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5V5.5"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 6h12M8 12h12M8 18h8"/><circle cx="4" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.2" fill="currentColor" stroke="none"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.5l4 2.5-4 2.5z"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4"/></svg>'
};

ICON.diary = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3.5h9.5a2.5 2.5 0 012.5 2.5v14l-3-2-3 2-3-2-3 2V6a2.5 2.5 0 012.5-2.5z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/></svg>';

/* ---------------- 本地数据 ---------------- */
function defaultDB() { return { v: 1, answers: {}, wrong: {}, tasks: {}, diary: {}, settings: { theme: 'auto' }, createdAt: Date.now(), pomo: { sessions: [], totalMin: 0, toms: 0 } }; }
/* 番茄数据向后兼容：旧进度没有 pomo 字段时补空，字段缺失/类型不对时补齐 */
function ensurePomo() {
  if (!DB || typeof DB !== 'object') return { sessions: [], totalMin: 0, toms: 0 };
  if (!DB.pomo || typeof DB.pomo !== 'object') DB.pomo = { sessions: [], totalMin: 0, toms: 0 };
  var p = DB.pomo;
  if (!Array.isArray(p.sessions)) p.sessions = [];
  if (typeof p.totalMin !== 'number' || isNaN(p.totalMin)) p.totalMin = 0;
  if (typeof p.toms !== 'number' || isNaN(p.toms)) p.toms = p.sessions.length;
  return p;
}
var storeOK = true, DB;
try {
  DB = JSON.parse(localStorage.getItem(LS));
  if (!DB || typeof DB !== 'object') DB = defaultDB();
  if (!DB.answers) DB = defaultDB();
} catch (e) { storeOK = false; DB = defaultDB(); }
if (!DB.settings) DB.settings = { theme: 'auto' };
ensurePomo();

function save() {
  try { localStorage.setItem(LS, JSON.stringify(DB)); }
  catch (e) { storeOK = false; }
  if (DESKTOP) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        var p = desktopApi().save_db(JSON.stringify(DB));
        if (p && p.catch) p.catch(function () { });
      } catch (e) { }
    }, 600);
  }
}

/* ---------------- 索引 ---------------- */
var PLAN = D.plan, OUT = D.outline, QS = D.questions, KC = D.kc, MAT = D.materials;
var START = D.meta.start, EXAM = D.meta.exam;
var OUTMAP = {}, QMAP = {}, BYREAD = {}, BYBOOK = {}, PLANMAP = {};
OUT.forEach(function (r) { OUTMAP[r.book + '-' + r.reading] = r; });
QS.forEach(function (q) { QMAP[q.id] = q; (BYREAD[q.book + '-' + q.reading] = BYREAD[q.book + '-' + q.reading] || []).push(q); });
QS.forEach(function (q) { (BYBOOK[q.book] = BYBOOK[q.book] || []).push(q); });
PLAN.forEach(function (d) { PLANMAP[d.date] = d; });
var TYPE_LABEL = { study: '学习', review: '复盘', mock: '模考', sprint: '冲刺', holiday: '休息', practice: '刷题' };

/* ---------------- 主题 / 提示 ---------------- */
function applyTheme() {
  var t = DB.settings.theme || 'auto';
  var dark = t === 'dark' || (t === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  var lbl = $('#themeLbl');
  if (lbl) lbl.textContent = '主题：' + (t === 'auto' ? '跟随系统' : t === 'dark' ? '深色' : '浅色');
}
var toastTimer;
function toast(msg) {
  var t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
}
function modal(title, html) {
  $('#modalT').textContent = title;
  $('#modalB').innerHTML = html;
  $('#modal').classList.remove('hidden');
}
function closeModal() { $('#modal').classList.add('hidden'); }

/* ---------------- 进度与复习 ---------------- */
var STEPS = [1, 3, 7, 15, 30];
function examDate() { return DB.settings.exam || EXAM; }
function taskDone(date, i) { return !!(DB.tasks[date] && DB.tasks[date][i]); }
function dayDoneCount(date) {
  var day = PLANMAP[date]; if (!day) return 0;
  var o = DB.tasks[date] || {}, n = 0;
  day.tasks.forEach(function (t, i) { if (o[i]) n++; });
  return n;
}
function dueWrong() {
  var t = todayISO();
  return Object.keys(DB.wrong).map(function (id) { return QMAP[id]; })
    .filter(function (q) { return q && DB.wrong[q.id].due <= t; });
}
function wrongCount() { return Object.keys(DB.wrong).length; }
function gradeWrong(id) {
  var w = DB.wrong[id] || { step: 0, first: Date.now() };
  w.step = 0; w.due = addDays(1); w.last = Date.now(); DB.wrong[id] = w;
}
function gradeReview(id, ok) {
  var w = DB.wrong[id]; if (!w) return;
  if (ok) { w.step = Math.min((w.step || 0) + 1, STEPS.length - 1); w.due = addDays(STEPS[w.step]); w.ok = (w.ok || 0) + 1; }
  else { w.step = 0; w.due = addDays(1); }
  w.last = Date.now();
}
function streak() {
  var set = {};
  Object.keys(DB.tasks).forEach(function (d) {
    var o = DB.tasks[d], any = false;
    for (var k in o) if (o[k]) any = true;
    if (any) set[d] = 1;
  });
  Object.keys(DB.answers).forEach(function (id) {
    var a = DB.answers[id]; if (a && a.ts) set[iso(new Date(a.ts))] = 1;
  });
  var d = new Date(), n = 0;
  if (!set[iso(d)]) d.setDate(d.getDate() - 1);
  while (set[iso(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function readingsDone() {
  var s = {};
  PLAN.forEach(function (day) {
    var o = DB.tasks[day.date] || {};
    day.tasks.forEach(function (t, i) {
      if (o[i] && (t.kind === 'read' || t.kind === 'quiz') && t.book && t.reading) s[t.book + '-' + t.reading] = 1;
    });
  });
  /* 没有对应任务时，用「这个 reading 的题全部做完」作为兜底 */
  Object.keys(BYREAD).forEach(function (key) {
    if (s[key]) return;
    var qs = BYREAD[key] || [];
    if (!qs.length) return;
    var all = qs.every(function (q) { return !!DB.answers[q.id]; });
    if (all) s[key] = 1;
  });
  return s;
}
function answeredStats(list) {
  var done = 0, ok = 0;
  list.forEach(function (q) { var a = DB.answers[q.id]; if (a) { done++; if (a.ok) ok++; } });
  return { done: done, ok: ok, total: list.length };
}

/* ---------------- 视图：今日 ---------------- */
function dayForToday() {
  var t = todayISO();
  if (t < START) return { day: PLAN[0], pre: true };
  if (t > EXAM) return { day: PLAN[PLAN.length - 1], post: true };
  return { day: PLANMAP[t] || null };
}
function btn(label, act, data, cls) {
  var attrs = '';
  if (data) for (var k in data) attrs += ' data-' + k + '="' + esc(data[k]) + '"';
  return '<button class="btn ' + (cls || 'ghost') + ' sm" data-act="' + act + '"' + attrs + '>' + label + '</button>';
}
function taskKindIcon(kind) {
  var map = { read: ICON.book, bank: ICON.list, video: ICON.play, wrong: ICON.wrong, mock: ICON.target, formula: ICON.clock, weekly: ICON.list, weak: ICON.target, rest: ICON.clock, review: ICON.book, quiz: ICON.list };
  return map[kind] || ICON.list;
}
function taskMeta(t) {
  var out = [];
  if (t.min) out.push('<span class="badge">' + t.min + ' 分钟</span>');
  if (t.kind === 'read') {
    out.push('<span class="badge pri">' + esc(t.pages || '') + '</span>');
    if (t.quiz) out.push('<span class="badge">教材题 ' + t.quiz + ' 道</span>');
  }
  if (t.kind === 'bank') {
    out.push('<span class="badge violet">' + esc(t.pages || '') + '</span>');
    out.push('<span class="badge">对答案：' + esc((t.answers || '').split('/').pop() || '') + '</span>');
  }
  if (t.kind === 'mock') out.push('<span class="badge ok">90 题 / 135 分钟</span>');
  if (t.kind === 'video') {
    out.push('<span class="badge pri">' + esc(t.subject_cn || t.subject || '') + '</span>');
    if (t.track) out.push('<span class="badge">' + ({ A: '主科', B: '辅科', C: '每日', S: '串讲', R1: '一轮', R2: '串讲' }[t.track] || t.track) + '</span>');
    if (t.speed) out.push('<span class="badge violet">' + t.speed + 'x</span>');
  }
  if (t.kind === 'review' && t.refs && t.refs.length) {
    out.push('<span class="badge violet">复习 ' + t.refs.length + ' 项</span>');
  }
  if (t.kind === 'quiz') {
    out.push('<span class="badge pri">' + esc(t.subject_cn || '') + '</span>');
  }
  return out.join('');
}
function taskActions(t) {
  var a = [];
  if (t.kind === 'read') {
    var o = OUTMAP[t.book + '-' + t.reading] || {};
    a.push(btn('打开原文 ' + (o.page_start ? 'p' + o.page_start : ''), 'open', { path: '教材/Book' + t.book + '.pdf', page: o.page_start || 1 }));
    a.push(btn('章节摘要', 'kc', { book: t.book, reading: t.reading }));
  } else if (t.kind === 'bank') {
    var ps = t.page_start || (String(t.pages || '').match(/p(\d+)/) || [])[1] || 1;
    a.push(btn('打开题目', 'open', { path: '网盘资料/题库/CFA 题库.pdf', page: ps }));
    if (t.answers) a.push(btn('对答案', 'open', { path: '网盘资料/' + t.answers, page: 1 }));
  } else if (t.kind === 'mock') {
    if (t.file) a.push(btn('开始模考', 'open', { path: '网盘资料/' + t.file, page: 1 }, 'ghost'));
    if (t.answers) a.push(btn('答案', 'open', { path: '网盘资料/' + t.answers, page: 1 }));
  } else if (t.kind === 'video') {
    a.push(btn('复制网盘路径', 'copypath', { text: t.hint || '' }));
  } else if (t.kind === 'quiz') {
    if (t.book && t.reading) {
      a.push(btn('做这组题', 'startReading', { key: t.book + '-' + t.reading }, 'ghost'));
      a.push(btn('章节摘要', 'kc', { book: t.book, reading: t.reading }));
    }
  } else if (t.kind === 'review') {
    a.push(btn('去错题本', 'nav', { nav: 'wrong' }));
  } else if (t.kind === 'wrong') {
    a.push(btn('去错题本', 'nav', { nav: 'wrong' }));
  } else if (t.kind === 'formula') {
    a.push(btn('打开 QuickSheet', 'open', { path: '教材/Quicksheet.pdf', page: 1 }));
  }
  return a.join('');
}

function viewToday() {
  var r = dayForToday(), day = r.day;
  var t = todayISO();
  var due = dueWrong();
  var dl = diffDays(examDate());
  if (!day) {
    return { title: '今日', sub: fmtDate(t), chips: '', html: '<div class="card pad"><div class="empty"><div class="big">🗓️</div>计划里没有今天，请到「计划」里查看。</div></div>' };
  }
  var o = DB.tasks[day.date] || {}, done = 0, total = day.tasks.length, planned = 0;
  day.tasks.forEach(function (x, i) { if (o[i]) done++; planned += (x.min || 0); });
  var deg = total ? Math.round(done / total * 360) : 0;
  var mins = 0; day.tasks.forEach(function (x) { if (!o[day.tasks.indexOf(x)]) mins += (x.min || 0); });
  var note = r.pre ? '还没到计划开始日，下面是你第一天（' + fmtDate(START) + '）的安排' : (r.post ? '计划期已结束，以下是最后一天' : '');
  var html = '';
  if (!storeOK) html += '<div class="tip" style="margin-bottom:14px">⚠️ 本地存储不可用：做题和打勾记录刷新后会丢失。建议用 Chrome / Edge 打开，或检查浏览器是否禁用了本地存储。</div>';
  html += '' +
    '<div class="hero">' +
      '<div><div class="ring" style="background:conic-gradient(var(--pri) ' + deg + 'deg, var(--bg2) 0)">' +
        '<div class="in"><b>' + (dl > 0 ? 'D-' + dl : dl === 0 ? 'D-Day' : 'D+' + (-dl)) + '</b><small>距 2/25 08:00 考试</small></div>' +
      '</div><div class="small dim" style="text-align:center;margin-top:10px">' + (note || (TYPE_LABEL[day.type] || '学习') + ' · 第 ' + (PLAN.indexOf(day) + 1) + '/' + PLAN.length + ' 天') + '</div></div>' +
      '<div>' +
        '<h2>' + fmtDate(day.date) + ' · 第 ' + (PLAN.indexOf(day) + 1) + ' 天</h2>' +
        '<div class="phase muted">' + (day.phase || '') + ' · 今日任务 <b>' + done + '/' + total + '</b> · ' + (done ? '还剩 ' + mins + ' 分钟' : '预计 ' + planned + ' 分钟') + '</div>' +
        '<div class="bar" style="margin:14px 0 4px"><i style="width:' + pct(done, total) + '%"></i></div>' +
        '<div class="hero-stats">' +
          '<div><b>' + streak() + '</b><small>连续打卡天数</small></div>' +
          '<div><b>' + Object.keys(DB.answers).length + '</b><small>累计做题</small></div>' +
          '<div><b>' + wrongCount() + '</b><small>错题本</small></div>' +
          '<div><b>' + due.length + '</b><small>今日待复习</small></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  html += '<div class="card pad" style="margin-top:16px"><div class="h"><h2>今日任务</h2><div class="right">' +
    '<button class="btn ghost sm" data-act="nav" data-nav="plan">看学习计划</button></div></div><div class="tasks">';
  day.tasks.forEach(function (task, i) {
    var isDone = !!o[i];
    var acts = taskActions(task);
    html += '<div class="task' + (isDone ? ' done' : '') + '">' +
      '<button class="box" data-act="task" data-date="' + day.date + '" data-i="' + i + '" aria-label="完成">' + ICON.check + '</button>' +
      '<div class="kind ' + task.kind + '">' + taskKindIcon(task.kind) + '</div>' +
      '<div class="t-main"><div class="t-label">' + esc(task.label) + '</div>' +
      '<div class="t-meta">' + taskMeta(task) + '</div></div>' +
      (acts ? '<div class="t-act">' + acts + '</div>' : '') +
      '</div>';
  });
  html += '</div></div>';

  /* 今日学习日记 + 今日看板 */
  html += '<div class="today-bottom">' + diaryEditorHTML({ withTitle: true, compact: true }) + todayBoardHTML(done, total, due) + '</div>';

  /* 今日复习 */
  html += '<div class="card pad" style="margin-top:16px"><div class="h"><h2>今日复习</h2><div class="right">' +
    '<button class="btn sm" data-act="review">开始复习（' + due.length + '）</button></div></div>';
  if (!due.length) {
    html += '<div class="empty" style="padding:24px 10px"><div class="big">✓</div>今天没有到期的错题。做错的题会在 1 / 3 / 7 / 15 / 30 天后自动回来。</div>';
  } else {
    html += '<div>' + due.slice(0, 6).map(function (q) {
      return '<div class="rowitem"><div class="grow"><div class="q">' + esc(q.stem.slice(0, 120)) + (q.stem.length > 120 ? '…' : '') + '</div>' +
        '<div class="m"><span class="badge">' + esc(q.id) + '</span><span class="badge bad">逾期 ' + Math.max(0, Math.abs(diffDays(DB.wrong[q.id].due))) + ' 天</span></div></div></div>';
    }).join('') + '</div>';
  }
  html += '</div>';

  return {
    title: '今日', sub: fmtDate(t) + ' · ' + (day.phase || ''),
    chips: '<span class="chip">目标 <b>' + esc(examDate()) + '</b></span>' +
      '<span class="chip">阶段 <b>' + esc(day.phase || '') + '</b></span>' +
      '<span class="chip">今日 <b>' + done + '/' + total + '</b></span>',
    html: html
  };
}

/* ---------------- 计划详情弹层 ---------------- */
function showPlanDay(date) {
  var day = PLANMAP[date];
  if (!day) { toast('这一天没有计划'); return; }
  var o = DB.tasks[date] || {};
  var done = 0, totalMin = 0;
  day.tasks.forEach(function (t, i) { if (o[i]) done++; totalMin += (t.min || 0); });
  var rows = day.tasks.map(function (t, i) {
    var isDone = !!o[i];
    var ext = '';
    if (t.kind === 'quiz' && t.book) {
      ext += '<button class="btn ghost sm" data-act="open" data-path="教材/Book' + t.book + '.pdf" data-page="' + (t.page_start || 1) + '">打开原文 p' + (t.page_start || 1) + '</button>';
      ext += '<button class="btn ghost sm" data-act="kc" data-book="' + t.book + '" data-reading="' + t.reading + '">章节摘要</button>';
    }
    if (t.kind === 'video' && t.hint) ext += '<button class="btn ghost sm" data-act="copypath" data-text="' + esc(t.hint) + '">复制网盘路径</button>';
    return '<div class="rowitem"><div class="grow"><div class="q">' + esc(t.label) + '</div>' +
      '<div class="m"><span class="badge">' + (t.min || 0) + ' 分钟</span>' +
      (t.subject_cn ? '<span class="badge pri">' + esc(t.subject_cn) + '</span>' : '') +
      '<span class="badge">' + ({ video: '视频', quiz: '教材题', bank: '1000题', review: '复习', wrong: '错题', formula: '背诵/公式', mock: '模考', weekly: '周复盘' }[t.kind] || t.kind) + '</span>' +
      ext + '</div></div>' +
      '<button class="btn ' + (isDone ? 'ok' : 'ghost') + ' sm" data-act="task" data-date="' + date + '" data-i="' + i + '">' + (isDone ? '已完成 ✓' : '标记完成') + '</button></div>';
  }).join('');
  modal('计划详情 · ' + date + '（' + (TYPE_LABEL[day.type] || '') + ' ｜ ' + (day.phase || '') + '）',
    '<div class="muted small" style="margin-bottom:12px">完成 ' + done + '/' + day.tasks.length + ' · 计划约 ' + totalMin + ' 分钟</div>' + rows);
}

/* ---------------- 视图：题库 ---------------- */
var bankState = { q: '', book: 0 };
function readingListHTML() {
  var q = bankState.q.trim().toLowerCase();
  var rows = OUT.filter(function (r) {
    if (bankState.book && r.book !== bankState.book) return false;
    if (q) {
      var zhq = ((D.readingZh || {})[r.book + '-' + r.reading] || {});
      var hay = (r.title + ' R' + r.reading + ' ' + (zhq.title_zh || '') + ' ' + (zhq.subject_cn || '')).toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  if (!rows.length) return '<div class="empty">没有匹配的 reading</div>';
  var html = '', lastBook = -1;
  rows.forEach(function (r) {
    if (r.book !== lastBook) { lastBook = r.book; html += '<div class="small dim" style="padding:10px 12px 4px">Book ' + r.book + ' · ' + esc((D.meta.books.filter(function (b) { return b.book === r.book; })[0] || {}).title || '') + '</div>'; }
    var list = BYREAD[r.book + '-' + r.reading] || [], st = answeredStats(list);
    var zh = ((D.readingZh || {})[r.book + '-' + r.reading] || {});
    html += '<button class="ritem' + (bankState.pick === r.book + '-' + r.reading ? ' on' : '') + '" data-act="pickReading" data-key="' + r.book + '-' + r.reading + '">' +
      '<div class="rt"><em>R' + r.reading + '</em><span>' + esc((zh.subject_cn || '') + ' · ' + (zh.title_zh || r.title)) + '</span></div>' +
      '<div class="rm"><span>Book' + r.book + '</span><span>·</span><span>p' + r.page_start + '–' + r.page_end + '</span><span>·</span><span>' + list.length + ' 题</span><span>·</span><span>已做 ' + st.done + '</span></div>' +
      '</button>';
  });
  return html;
}
function bankPaneHTML() {
  if (bankState.pick) {
    var r = OUT.filter(function (x) { return x.book + '-' + x.reading === bankState.pick; })[0];
    var list = BYREAD[bankState.pick] || [];
    var st = answeredStats(list);
    var zh0 = ((D.readingZh || {})[bankState.pick] || {});
    return '<div class="card pad"><div class="h"><h2>R' + r.reading + ' · ' + esc(zh0.title_zh || r.title) + '</h2></div>' +
      '<div class="muted small" style="margin-bottom:14px">' + esc(zh0.subject_cn || '') + ' · Book' + r.book + ' · PDF p' + r.page_start + '–' + r.page_end + ' · 教材题 ' + list.length + ' 道 · 已做 ' + st.done + ' · 正确 ' + st.ok + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">' +
        '<button class="btn sm" data-act="startReading">开始做题（' + list.length + '）</button>' +
        btn('只做未做', 'startReadingUndone') +
        btn('打开原文', 'open', { path: '教材/Book' + r.book + '.pdf', page: r.page_start }) +
        btn('章节摘要', 'kc', { book: r.book, reading: r.reading }) +
      '</div>' +
      '<table><tr><th>#</th><th>题干</th><th>状态</th></tr>' +
      list.map(function (q) {
        var a = DB.answers[q.id];
        return '<tr><td>' + q.no + '</td><td>' + esc(q.stem.slice(0, 90)) + (q.stem.length > 90 ? '…' : '') + '</td><td>' +
          (a ? (a.ok ? '<span class="badge ok">对</span>' : '<span class="badge bad">错</span>') : '<span class="badge">未做</span>') + '</td></tr>';
      }).join('') + '</table></div>';
  }
  return '<div class="card pad"><div class="empty"><div class="big">📚</div>从左侧选一个 reading，或直接来一组随机题。</div>' +
    '<div style="display:flex;gap:8px;justify-content:center;margin-top:6px">' +
    '<button class="btn" data-act="random10">随机 10 题</button>' +
    '<button class="btn ghost" data-act="randomWrong">错题 10 题</button></div></div>';
}
function viewBank() {
  var html = '<div class="filter">' +
    '<select class="input f-select" id="bookSel"><option value="0">全部教材</option>' +
    D.meta.books.map(function (b) { return '<option value="' + b.book + '"' + (bankState.book === b.book ? ' selected' : '') + '>Book ' + b.book + ' · ' + esc(b.title.slice(0, 10)) + '</option>'; }).join('') +
    '</select>' +
    '<input class="input" id="qsearch" placeholder="搜 reading 标题 / 编号（R28、duration…）" value="' + esc(bankState.q) + '" style="flex:1;min-width:200px">' +
    '<button class="btn" data-act="random10">随机 10 题</button>' +
    '</div>' +
    '<div class="split"><div class="card"><div class="rlist" id="rlist">' + readingListHTML() + '</div></div>' +
    '<div id="bankPane">' + bankPaneHTML() + '</div></div>';
  return { title: '题库', sub: '572 道教材题 ｜ 按 reading 练习，做错自动进错题本',
    chips: '<span class="chip">共 <b>' + QS.length + '</b> 道</span><span class="chip">已做 <b>' + Object.keys(DB.answers).length + '</b></span><span class="chip">错题 <b>' + wrongCount() + '</b></span>',
    html: html, after: function () {
    var s = $('#qsearch');
    if (s) s.addEventListener('input', function (e) { bankState.q = e.target.value; $('#rlist').innerHTML = readingListHTML(); });
    var b = $('#bookSel');
    if (b) b.addEventListener('change', function (e) { bankState.book = +e.target.value; $('#rlist').innerHTML = readingListHTML(); });
  } };
}

/* ---------------- 答题器 ---------------- */
var quiz = null;
function startQuiz(list, title, mode) {
  if (!list.length) { toast('没有可做的题'); return; }
  quiz = { list: list, i: 0, marks: [], title: title || '练习', mode: mode || 'practice' };
  state.view = 'quiz'; render();
}
function viewQuiz() {
  var q = quiz.list[quiz.i];
  if (!q) return quizSummary();
  var a = DB.answers[q.id] || null;
  var inWrong = !!DB.wrong[q.id];
  var answered = quiz.marks[quiz.i] != null || (a && quiz.mode === 'practice' && quiz.auto && false);
  var chosen = quiz.marks[quiz.i];
  var o = OUTMAP[q.book + '-' + q.reading] || {};
  var dots = quiz.list.map(function (x, i) {
    var cls = quiz.marks[i] == null ? '' : (quiz.marks[i] === true ? 'right' : 'wrong');
    return '<span class="dot ' + cls + (i === quiz.i ? ' cur' : '') + '" title="第 ' + (i + 1) + ' 题"></span>';
  }).join('');
  var html = '<div class="card pad">' +
    '<div class="quiz-head">' +
      '<button class="btn ghost sm" data-act="quitQuiz">← 退出</button>' +
      '<span class="badge">' + esc(quiz.title) + '</span>' +
      '<span class="badge pri">第 ' + (quiz.i + 1) + ' / ' + quiz.list.length + ' 题</span>' +
      (q.los ? '<span class="badge violet">' + esc(q.los) + '</span>' : '') +
      '<span class="badge">原书 p' + q.page + '</span>' +
      '<div style="margin-left:auto" class="dots">' + dots + '</div>' +
    '</div>' +
    '<div class="qstem">' + esc(q.stem) + '</div>' +
    '<div class="opts">' + ['A', 'B', 'C'].filter(function (k) { return q.options[k]; }).map(function (k) {
      var cls = '';
      if (chosen != null) {
        if (k === q.answer) cls = ' right';
        else if (k === chosen) cls = ' wrong';
      }
      return '<button class="opt' + cls + '" data-act="answer" data-opt="' + k + '"' + (chosen != null ? ' disabled' : '') + '>' +
        '<span class="ltr">' + k + '</span><span>' + esc(q.options[k]) + '</span></button>';
    }).join('') + '</div>';

  if (chosen != null) {
    var ok = chosen === q.answer;
    html += '<div class="feedback ' + (ok ? 'ok' : 'bad') + '"><div class="fhead">' + (ok ? '✓ 答对了' : '✕ 答错了') +
      ' <span class="badge" style="margin-left:auto">正确答案 ' + q.answer + '</span></div><div class="fbody">' +
      (q.explanation ? '<p>' + esc(q.explanation) + '</p>' : '<p class="dim">原书解析是图片（PDF p' + (q.page + 2) + ' 附近），这里没有文字解析。</p>') +
      '<p class="small dim">' + (inWrong && ok ? '这道题在错题本里，已按复习进度安排下次复习。' : ok ? '' : '已加入错题本，1 天后回来复习。') + '</p>' +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
      btn('打开原书 p' + q.page, 'open', { path: '教材/Book' + q.book + '.pdf', page: q.page }) +
      '</div></div></div>';
    html += '<div class="quiz-nav"><span class="small dim">' + (quiz.marks.filter(function (x) { return x === true; }).length) + ' 对 / ' + quiz.marks.filter(function (x) { return x != null; }).length + ' 已答</span>' +
      '<button class="btn" data-act="nextQ">' + (quiz.i + 1 < quiz.list.length ? '下一题 →' : '看结果 →') + '</button></div>';
  } else {
    html += '<div class="quiz-nav"><span class="small dim">快捷键：A / B / C 选择，Enter 下一题</span></div>';
  }
  html += '</div>';
  return { title: '做题', sub: q.id, chips: '', html: html };
}
function quizSummary() {
  var total = quiz.list.length, ok = quiz.marks.filter(function (x) { return x === true; }).length;
  var wrongs = quiz.list.filter(function (q, i) { return quiz.marks[i] === false; });
  var html = '<div class="card pad"><div class="empty" style="padding:28px 10px"><div style="font-size:34px;font-weight:750;letter-spacing:-1px">' + ok + ' / ' + total + '</div>' +
    '<div class="muted" style="margin-top:6px">正确率 ' + pct(ok, total) + '% · ' + (pct(ok, total) >= 70 ? '不错，继续保持' : '建议回原文把这几个点再看一遍') + '</div></div>' +
    (wrongs.length ? '<div class="h"><h2>这次错的题（' + wrongs.length + '）</h2></div>' + wrongs.slice(0, 12).map(function (q) {
      return '<div class="rowitem"><div class="grow"><div class="q">' + esc(q.stem.slice(0, 110)) + (q.stem.length > 110 ? '…' : '') + '</div>' +
        '<div class="m"><span class="badge">' + esc(q.id) + '</span><span class="badge bad">正确 ' + q.answer + '</span>' +
        '<button class="btn ghost sm" data-act="open" data-path="教材/Book' + q.book + '.pdf" data-page="' + q.page + '">原文 p' + q.page + '</button></div></div></div>';
    }).join('') : '') +
    '<div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap">' +
      '<button class="btn" data-act="nav" data-nav="today">回到今日</button>' +
      '<button class="btn ghost" data-act="nav" data-nav="bank">继续题库</button>' +
      '<button class="btn ghost" data-act="nav" data-nav="wrong">看错题本</button>' +
    '</div></div>';
  return { title: '结果', sub: quiz.title, chips: '', html: html };
}

/* ---------------- 视图：错题本 ---------------- */
var CAUSES = ['概念没懂', '公式记混', '计算失误', '看错题', '蒙对/不确定'];
function viewWrong() {
  var ids = Object.keys(DB.wrong);
  var t = todayISO();
  if (!ids.length) {
    return { title: '错题本', sub: '做错的题会自动进这里', chips: '', html: '<div class="card pad"><div class="empty"><div class="big">🎯</div>还没有错题。去「题库」做几道，错题会自动按 1/3/7/15/30 天回来。</div><div style="text-align:center"><button class="btn" data-act="nav" data-nav="bank">去题库</button></div></div></div>' };
  }
  var due = ids.filter(function (id) { return DB.wrong[id].due <= t; }).length;
  var html = '<div class="card pad"><div class="h"><h2>错题本（' + ids.length + '）</h2><div class="right"><span class="badge bad">今日到期 ' + due + '</span>' +
    '<button class="btn sm" data-act="review">复习到期</button><button class="btn ghost sm" data-act="randomWrong">随机 10 题</button></div></div>';
  ids.sort(function (a, b) { return DB.wrong[a].due < DB.wrong[b].due ? -1 : 1; }).forEach(function (id) {
    var q = QMAP[id]; if (!q) return;
    var w = DB.wrong[id];
    var left = Math.round((parseISO(w.due) - parseISO(t)) / 86400000);
    var state = left < 0 ? '<span class="badge bad">逾期 ' + (-left) + ' 天</span>' : left === 0 ? '<span class="badge warn">今天</span>' : '<span class="badge">' + left + ' 天后</span>';
    html += '<div class="rowitem"><div class="grow"><div class="q">' + esc(q.stem.slice(0, 130)) + (q.stem.length > 130 ? '…' : '') + '</div>' +
      '<div class="m"><span class="badge">' + esc(q.id) + '</span>' + state +
      '<span class="badge ok">正确 ' + q.answer + '</span>' +
      '<select class="input" style="padding:3px 8px;font-size:12px" data-act="cause" data-id="' + id + '">' +
        '<option value="">归因…</option>' + CAUSES.map(function (c) { return '<option' + (w.cause === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
      '<button class="btn ghost sm" data-act="open" data-path="教材/Book' + q.book + '.pdf" data-page="' + q.page + '">原文 p' + q.page + '</button>' +
      '<button class="btn ghost sm" data-act="delWrong" data-id="' + id + '">移出</button>' +
      '</div></div></div>';
  });
  html += '</div>';
  return { title: '错题本', sub: '按艾宾浩斯节奏回流：1 / 3 / 7 / 15 / 30 天', chips: '', html: html };
}

/* ---------------- 视图：计划 ---------------- */
function viewPlan() {
  var weeks = [], map = {};
  PLAN.forEach(function (d) {
    var w = weekStart(d.date);
    if (!map[w]) { map[w] = { start: w, days: [] }; weeks.push(map[w]); }
    map[w].days.push(d);
  });
  var t = todayISO();
  var html = '<div class="card pad">' +
    '<div class="h"><h2>' + weeks.length + ' 周学习计划</h2><div class="right small dim">' + (D.meta.start || '') + ' → ' + (D.meta.exam || '') + ' · 10 科目 · ' + PLAN.reduce(function (a, d) { return a + d.tasks.filter(function (x) { return x.kind === 'video'; }).length; }, 0) + ' 段视频 · ' + PLAN.reduce(function (a, d) { return a + d.tasks.filter(function (x) { return x.kind === 'quiz'; }).length; }, 0) + ' 组教材题</div></div>';
  weeks.forEach(function (w, wi) {
    var ds = w.days, doneAll = 0, totAll = 0;
    ds.forEach(function (d) { totAll += d.tasks.length; doneAll += dayDoneCount(d.date); });
    var hasToday = ds.some(function (d) { return d.date === t; });
    html += '<details class="week"' + (hasToday || wi === 0 ? ' open' : '') + '><summary class="wsum">' +
      '<span class="wno">第 ' + (wi + 1) + ' 周</span>' +
      '<span class="wt">' + (parseISO(ds[0].date).getMonth() + 1) + '/' + parseISO(ds[0].date).getDate() + ' – ' + (parseISO(ds[ds.length - 1].date).getMonth() + 1) + '/' + parseISO(ds[ds.length - 1].date).getDate() +
        ' · ' + (ds[0].phase || '') + '</span>' +
      '<span class="wr"><span class="badge">' + pct(doneAll, totAll) + '%</span>' +
      '<div class="bar" style="width:90px"><i style="width:' + pct(doneAll, totAll) + '%"></i></div></span></summary><div class="days">';
    ds.forEach(function (d) {
      var done = dayDoneCount(d.date), tot = d.tasks.length;
      var seenS = {};
      var chips = d.tasks.map(function (x) {
        if (x.kind === 'video') { var kk = x.subject_cn || x.subject || ''; if (seenS[kk]) return ''; seenS[kk] = 1; return '<span class="tsk-sm read">' + esc(kk) + '</span>'; }
        if (x.kind === 'read') return '<span class="tsk-sm read">R' + x.reading + '</span>';
        if (x.kind === 'bank') return '<span class="tsk-sm bank">' + x.subject + ' Q' + x.from + '–' + x.to + '</span>';
        if (x.kind === 'mock') return '<span class="tsk-sm mock">Mock ' + (x.label.match(/\d+/) || [''])[0] + '</span>';
        if (x.kind === 'wrong') return '<span class="tsk-sm wrong">错题</span>';
        return '';
      }).filter(Boolean).join('');
      html += '<div class="day' + (d.date === t ? ' today' : '') + '" data-act="planDay" data-date="' + d.date + '" style="cursor:pointer"><div class="dd">' + (parseISO(d.date).getMonth() + 1) + '/' + parseISO(d.date).getDate() + ' 周' + d.dow +
        '<div class="small dim">' + (TYPE_LABEL[d.type] || '') + '</div></div>' +
        '<div class="dc"><div>' + (d.type === 'holiday' ? '休息（计划留白）' : d.type === 'sprint' ? '冲刺：串讲 + 错题 + 公式' : d.type === 'mock' ? '模考日' : d.type === 'review' ? '复盘日' : (function () { var v = d.tasks.filter(function (x) { return x.kind === 'video'; }).length; return d.type === 'practice' ? '周末刷题日' : (v ? '看 ' + v + ' 段视频' : '复盘'); })()) + '</div>' +
        '<div class="dt">' + chips + '</div></div>' +
        '<div style="flex:0 0 74px;text-align:right"><span class="badge ' + (done === tot && tot ? 'ok' : '') + '">' + done + '/' + tot + '</span></div></div>';
    });
    html += '</div></details>';
  });
  html += '</div>';
  return { title: '计划', sub: '周一到周六学习，周日复盘；元旦与春节留白', chips: '', html: html };
}

/* ---------------- 视图：进度 ---------------- */
function viewProgress() {
  var ansKeys = Object.keys(DB.answers);
  var ok = ansKeys.filter(function (id) { return DB.answers[id].ok; }).length;
  var rd = readingsDone(), rdCount = Object.keys(rd).length;
  var html = weekReportHTML() + '<div style="height:16px"></div>' + '<div class="grid g4" style="margin-bottom:16px">' +
    statCard(Object.keys(DB.answers).length, '累计做题', '共 ' + QS.length + ' 道教材题') +
    statCard(pct(ok, ansKeys.length) + '%', '正确率', ok + ' 对 / ' + ansKeys.length + ' 已答') +
    statCard(rdCount + ' / ' + OUT.length, '已读 reading', '教材 102 个 reading') +
    statCard(streak() + ' 天', '连续打卡', '今天' + (DB.tasks[todayISO()] ? '' : '还没打卡')) +
    '</div>';

  html += '<div class="card pad" style="margin-bottom:16px"><div class="h"><h2>分册进度</h2></div>';
  D.meta.books.forEach(function (b) {
    var rs = OUT.filter(function (r) { return r.book === b.book; });
    var done = rs.filter(function (r) { return rd[r.book + '-' + r.reading]; }).length;
    var qs = BYBOOK[b.book] || [], st = answeredStats(qs);
    html += '<div style="margin:14px 0">' +
      '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><b style="font-size:13.5px;word-break:break-word">Book ' + b.book + ' · ' + esc(b.title) + '</b>' +
      '<span class="small dim" style="margin-left:auto">reading ' + done + '/' + rs.length + ' · 题 ' + st.done + '/' + st.total + ' · 正确率 ' + pct(st.ok, st.done) + '%</span></div>' +
      '<div class="bar" style="margin-top:7px"><i style="width:' + pct(done, rs.length) + '%"></i></div></div>';
  });
  html += '</div>';

  html += '<div class="card pad"><div class="h"><h2>学习热力图</h2><div class="right small dim">颜色越深 = 当天任务完成越多</div></div><div class="heat-wrap"><div class="heat">';
  PLAN.forEach(function (d) {
    var done = dayDoneCount(d.date), tot = d.tasks.length, r = tot ? done / tot : 0;
    var cls = d.type === 'holiday' ? 'rest' : d.type === 'mock' ? 'mock' : r === 0 ? '' : r < .34 ? 'l1' : r < .67 ? 'l2' : r < 1 ? 'l3' : 'l4';
    if (d.date === todayISO()) cls += ' today';
    html += '<div class="hc ' + cls + '" title="' + d.date + ' ' + (TYPE_LABEL[d.type] || '') + ' ' + (tot ? done + '/' + tot : '') + '"></div>';
  });
  html += '</div></div><div class="legend"><i class="hc"></i>未开始 <i class="hc l2"></i>一半 <i class="hc l4"></i>完成 <i class="hc mock"></i>模考 <i class="hc rest"></i>休息</div></div>';
  return { title: '进度', sub: '数据只存在这台电脑上', chips: '', html: html };
}
function statCard(v, label, sub) {
  return '<div class="stat"><b>' + v + '</b><small>' + label + '</small>' + (sub ? '<div class="dim" style="font-size:11.5px;margin-top:4px">' + sub + '</div>' : '') + '</div>';
}

/* ---------------- 番茄钟 + 番茄成长花园（低多边形可爱风） ---------------- */
var POMO_FOCUS_SEC = 25 * 60, POMO_BREAK_SEC = 5 * 60;
var POMO_SEGMENTS = 24;
var POMO = { phase: 'focus', total: POMO_FOCUS_SEC, remain: POMO_FOCUS_SEC, elapsed: 0, running: false, task: '自由专注', iv: null };

function pomoMMSS(sec) {
  var s = Math.max(0, Math.round(sec || 0));
  return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
}
function pomoPolar(cx, cy, r, deg) {
  var a = deg * Math.PI / 180;
  return [Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cy + r * Math.sin(a)) * 10) / 10];
}
function pomoLitCount() {
  var done = POMO.total ? (POMO.total - POMO.remain) / POMO.total : 0;
  return Math.max(0, Math.min(POMO_SEGMENTS, Math.round(POMO_SEGMENTS * done)));
}
/* 24 段低多边形环：内圈玻璃圆盘 + 24 个梯形色块，走过的段落点亮 */
function pomoRingSVG() {
  var i, a0, a1, o0, o1, i1, i2, lit = pomoLitCount();
  var s = '<defs><linearGradient id="pomoLitGrad" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fbbf24"/><stop offset=".5" stop-color="#fb7185"/><stop offset="1" stop-color="#f43f5e"/></linearGradient>' +
    '<radialGradient id="pomoDiscGrad" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="rgba(255,255,255,.92)"/><stop offset="1" stop-color="rgba(255,255,255,.4)"/></radialGradient></defs>' +
    '<circle class="pomo-disc" cx="100" cy="100" r="73" fill="url(#pomoDiscGrad)"/><g id="pomoRing">';
  for (i = 0; i < POMO_SEGMENTS; i++) {
    a0 = -90 + i * (360 / POMO_SEGMENTS) + 1.7;
    a1 = -90 + (i + 1) * (360 / POMO_SEGMENTS) - 1.7;
    o0 = pomoPolar(100, 100, 98, a0); o1 = pomoPolar(100, 100, 98, a1);
    i1 = pomoPolar(100, 100, 82, a1); i2 = pomoPolar(100, 100, 82, a0);
    s += '<polygon class="pomo-seg' + (i < lit ? ' lit' : '') + '" data-i="' + i + '" points="' +
      o0[0] + ',' + o0[1] + ' ' + o1[0] + ',' + o1[1] + ' ' + i1[0] + ',' + i1[1] + ' ' + i2[0] + ',' + i2[1] + '"/>';
  }
  return s + '</g>';
}
function pomoIconSVG() {
  return '<svg class="pomo-icon" viewBox="0 0 64 64" aria-hidden="true">' + lpFruit(32, 36, 21, false) + '</svg>';
}
function pomoElapsedText() {
  if (POMO.phase !== 'focus' || !POMO.elapsed) return '';
  return '本段已专注 ' + Math.floor(POMO.elapsed / 60) + ' 分 ' + pad(POMO.elapsed % 60) + ' 秒';
}
function pomoDayCount(date) {
  var n = 0;
  ensurePomo().sessions.forEach(function (s) { if (s && s.date === date) n++; });
  return n;
}
function pomoShift(date, n) { var d = parseISO(date); d.setDate(d.getDate() + n); return iso(d); }
function pomoWeekStart() { return weekStart(todayISO()); }
function pomoWeekCount() {
  var ws = pomoWeekStart(), we = pomoShift(ws, 6), n = 0;
  ensurePomo().sessions.forEach(function (s) { if (s && s.date >= ws && s.date <= we) n++; });
  return n;
}
function pomoStreak() {
  var set = {}, d = new Date(), n = 0;
  ensurePomo().sessions.forEach(function (s) { if (s && s.date) set[s.date] = 1; });
  if (!set[iso(d)]) d.setDate(d.getDate() - 1);
  while (set[iso(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function pomoMaxDay() {
  var m = {}, max = 0;
  ensurePomo().sessions.forEach(function (s) { if (s && s.date) m[s.date] = (m[s.date] || 0) + 1; });
  for (var k in m) if (m[k] > max) max = m[k];
  return max;
}
/* 阶段：0-2 种子/嫩芽，3-5 幼苗，6-10 开花，11-19 青果，20+ 红果满藤 */
function pomoStage(n) {
  if (n >= 20) return { key: 'harvest', from: 20, next: 0, name: '红果满藤', tip: '花园大丰收，继续保持专注节奏' };
  if (n >= 11) return { key: 'green', from: 11, next: 20, name: '青果', tip: '再种 ' + (20 - n) + ' 颗，番茄就全红了' };
  if (n >= 6) return { key: 'bloom', from: 6, next: 11, name: '开花', tip: '再种 ' + (11 - n) + ' 颗就结果了' };
  if (n >= 3) return { key: 'seedling', from: 3, next: 6, name: '幼苗', tip: '再种 ' + (6 - n) + ' 颗就开花' };
  return { key: 'sprout', from: 0, next: 3, name: n > 0 ? '嫩芽' : '种子', tip: '再种 ' + (3 - n) + ' 颗，长成幼苗' };
}
/* ---------- 低多边形绘制小工具（每个面纯色 + 硬边折面） ---------- */
function lpPts(pts) {
  var out = [], i;
  for (i = 0; i < pts.length; i++) out.push((Math.round(pts[i][0] * 10) / 10) + ',' + (Math.round(pts[i][1] * 10) / 10));
  return out.join(' ');
}
function lpF(pts, fill) { return '<polygon fill="' + fill + '" points="' + lpPts(pts) + '"/>'; }
function lpC(pts, cls) { return '<polygon class="' + cls + '" points="' + lpPts(pts) + '"/>'; }
function lpOctagon(cx, cy, r) {
  var pts = [], i, a;
  for (i = 0; i < 8; i++) { a = (-90 + i * 45) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
function lpSun(cx, cy, r) {
  var rim = lpOctagon(cx, cy, r), cols = ['#fde68a', '#fcd34d', '#fbbf24', '#fcd34d', '#fde68a', '#fbbf24', '#fcd34d', '#fbbf24'], s = '', i, a, x1, y1, x2, y2, x3, y3;
  for (i = 0; i < 8; i++) s += lpF([[cx, cy], rim[i], rim[(i + 1) % 8]], cols[i]);
  for (i = 0; i < 8; i++) {
    a = (-90 + i * 45 + 22.5) * Math.PI / 180;
    x1 = cx + (r + 3) * Math.cos(a); y1 = cy + (r + 3) * Math.sin(a);
    x2 = cx + (r + 15) * Math.cos(a - 0.1); y2 = cy + (r + 15) * Math.sin(a - 0.1);
    x3 = cx + (r + 15) * Math.cos(a + 0.1); y3 = cy + (r + 15) * Math.sin(a + 0.1);
    s += lpF([[x1, y1], [x2, y2], [x3, y3]], i % 2 ? '#fde68a' : '#fcd34d');
  }
  return s;
}
function lpMoon(cx, cy, r) {
  var rim = lpOctagon(cx, cy, r), cols = ['#e0e7ff', '#c7d2fe', '#a5b4fc', '#c7d2fe', '#e0e7ff', '#a5b4fc', '#c7d2fe', '#a5b4fc'], s = '', i;
  for (i = 0; i < 8; i++) s += lpF([[cx, cy], rim[i], rim[(i + 1) % 8]], cols[i]);
  s += lpF([[cx - 9, cy - 6], [cx - 2, cy - 10], [cx - 3, cy - 1]], '#818cf8');
  s += lpF([[cx + 4, cy + 3], [cx + 11, cy + 1], [cx + 6, cy + 9]], '#818cf8');
  s += lpF([[cx - 5, cy + 8], [cx + 1, cy + 11], [cx - 2, cy + 15]], '#6366f1');
  return s;
}
function lpCloud(cx, cy, sc) {
  return '<g class="lp-cloud" transform="translate(' + cx + ',' + cy + ') scale(' + sc + ')">' +
    lpC([[-42, 10], [-18, -13], [4, 10]], 'lp-cloud-a') +
    lpC([[-18, -13], [8, -22], [26, 10]], 'lp-cloud-b') +
    lpC([[-42, 10], [26, 10], [16, 17], [-32, 17]], 'lp-cloud-c') +
    '</g>';
}
function lpGrass(x, y, sc) {
  return '<g class="lp-grass" transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
    lpF([[0, 0], [-8, -21], [-2, 0]], '#4ade80') +
    lpF([[0, 0], [6, -25], [3, 0]], '#22c55e') +
    lpF([[0, 0], [-2, -14], [2, 0]], '#16a34a') +
    '</g>';
}
function lpButterfly(x, y, sc) {
  return '<g class="lp-butterfly" transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
    lpF([[-2, 2], [-17, -8], [-12, 9]], '#fda4af') +
    lpF([[-2, 2], [-12, 9], [-4, 11]], '#fb7185') +
    lpF([[2, 2], [17, -8], [12, 9]], '#86efac') +
    lpF([[2, 2], [12, 9], [4, 11]], '#4ade80') +
    lpF([[-2, -1], [2, -1], [0, 9]], '#64748b') +
    '</g>';
}
function lpLadybug(x, y, sc) {
  return '<g class="lp-bug" transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
    lpF([[-9, 4], [9, 4], [0, -5]], '#ef4444') +
    lpF([[-9, 4], [0, -5], [0, 4]], '#dc2626') +
    lpF([[-4, -5], [4, -5], [0, 0]], '#1f2937') +
    lpF([[-4, 1], [-1, -1], [-1, 2]], '#111827') +
    lpF([[3, 2], [5, 0], [5, 3]], '#111827') +
    '</g>';
}
function lpSign(x, y) {
  var bx = x, by = y, p1 = [bx - 26, by - 18], p2 = [bx + 26, by - 22], p3 = [bx + 28, by + 12], p4 = [bx - 24, by + 16];
  return '<g class="lp-sign">' +
    lpF([[bx - 3, by + 30], [bx, by + 30], [bx, by + 2]], '#b45309') +
    lpF([[bx, by + 30], [bx + 3, by + 30], [bx + 3, by + 2], [bx, by + 2]], '#92400e') +
    lpF([p1, p2, p3, p4], '#d97706') +
    lpF([p1, p2, [bx + 24, by - 7], [bx - 24, by - 4]], '#f59e0b') +
    lpF([p4, p3, [bx + 24, by + 8], [bx - 22, by + 10]], '#b45309') +
    lpF([[bx, by - 7], [bx - 8, by + 5], [bx + 8, by + 4]], '#f43f5e') +
    lpF([[bx, by - 7], [bx + 8, by + 4], [bx + 2, by + 8]], '#be123c') +
    lpF([[bx - 1, by - 10], [bx + 3, by - 5], [bx - 4, by - 5]], '#22c55e') +
    '</g>';
}
function lpStem(x1, y1, x2, y2, w1, w2, c1, c2) {
  var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var nx = -dy / len, ny = dx / len;
  var a = [x1 + nx * w1, y1 + ny * w1], b = [x2 + nx * w2, y2 + ny * w2];
  var c = [x2 - nx * w2, y2 - ny * w2], d = [x1 - nx * w1, y1 - ny * w1];
  return lpF([a, b, c], c1) + lpF([a, c, d], c2);
}
function lpLeaf(x, y, rot, sc, variant) {
  var pal = [['#16a34a', '#22c55e', '#4ade80'], ['#22c55e', '#4ade80', '#16a34a'], ['#15803d', '#22c55e', '#4ade80']][variant % 3];
  return '<g class="lp-leaf" transform="translate(' + x + ',' + y + ') rotate(' + rot + ') scale(' + (sc || 1) + ')">' +
    lpF([[0, 0], [-13, -9], [0, -26]], pal[0]) +
    lpF([[0, 0], [0, -26], [13, -9]], pal[1]) +
    lpF([[-13, -9], [0, -3], [13, -9]], pal[2]) +
    '<polyline points="0,-3 0,-22" fill="none" stroke="#14532d" stroke-width="1.2" opacity=".5"/></g>';
}
function lpFlower(x, y, sc) {
  var cols = ['#fecdd3', '#fda4af', '#fbcfe8', '#fda4af', '#fff1f2'], s = '', k;
  s += '<g class="lp-flower" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">';
  for (k = 0; k < 5; k++) s += '<polygon points="0,-12 -5,-3 5,-3" fill="' + cols[k] + '" transform="rotate(' + (k * 72) + ')"/>';
  s += lpF([[0, -4], [4, 2], [-4, 2]], '#fbbf24') + lpF([[0, -4], [4, 2], [0, 4]], '#f59e0b');
  return s + '</g>';
}
function lpFruit(cx, cy, r, green) {
  var rim = lpOctagon(cx, cy, r), s = '<g class="lp-fruit">', i;
  var cols = green
    ? ['#d9f99d', '#bef264', '#a3e635', '#84cc16', '#bef264', '#65a30d', '#a3e635', '#84cc16']
    : ['#fbbf24', '#fb7185', '#f43f5e', '#e11d48', '#f43f5e', '#be123c', '#e11d48', '#be123c'];
  for (i = 0; i < 8; i++) s += lpF([[cx, cy], rim[i], rim[(i + 1) % 8]], cols[i]);
  var ty = cy - r - 1;
  s += lpF([[cx, ty], [cx - 10, ty + 6], [cx - 2, ty + 7]], '#166534');
  s += lpF([[cx, ty], [cx - 2, ty + 7], [cx + 8, ty + 6]], '#15803d');
  s += lpF([[cx, ty], [cx + 8, ty + 6], [cx + 12, ty + 3]], '#22c55e');
  s += lpF([[cx, ty - 1], [cx + 2, ty + 8], [cx - 4, ty + 7]], '#4ade80');
  return s + '</g>';
}
function lpMiniTomato(cls) {
  return '<svg class="' + (cls || '') + '" viewBox="0 0 14 14" aria-hidden="true">' +
    '<polygon points="7,3 12.5,7 10,12.5 4,12.5 1.5,7" fill="#f43f5e"/>' +
    '<polygon points="7,3 12.5,7 7,8.6" fill="#fb7185"/>' +
    '<polygon points="7,3 7,8.6 1.5,7" fill="#be123c"/>' +
    '<polygon points="7,0.8 9,4.4 5,4.4" fill="#22c55e"/>' +
    '</svg>';
}
function lpBadgeIcon(kind) {
  var s = '<svg viewBox="0 0 24 24" aria-hidden="true">';
  if (kind === 'tomato') {
    s += '<g transform="translate(12,13.5) scale(0.33)">' + lpFruit(0, 0, 22, false) + '</g>';
  } else if (kind === 'sprout') {
    s += lpF([[12, 21], [10, 12], [13, 13]], '#16a34a');
    s += lpF([[12, 12], [4, 10], [7, 16]], '#4ade80') + lpF([[12, 12], [7, 16], [12, 17]], '#22c55e');
    s += lpF([[12, 12], [20, 9], [17, 16]], '#86efac') + lpF([[12, 12], [17, 16], [12, 17]], '#22c55e');
  } else if (kind === 'leaf') {
    s += lpF([[12, 21], [12, 9], [3, 7]], '#16a34a');
    s += lpF([[12, 21], [12, 9], [21, 7]], '#4ade80');
    s += '<polyline points="12,20 12,10" stroke="#166534" stroke-width="1"/>';
    s += lpF([[12, 14], [6, 11], [9, 17]], '#22c55e');
  } else if (kind === 'flame') {
    s += lpF([[12, 22], [5, 15], [8, 6], [12, 11]], '#fb7185');
    s += lpF([[12, 22], [8, 6], [13, 2], [15, 10]], '#f43f5e');
    s += lpF([[12, 22], [15, 10], [20, 16]], '#fda4af');
    s += lpF([[12, 22], [15, 16], [17, 20]], '#fbbf24');
  } else if (kind === 'medal') {
    s += lpF([[8, 13], [4, 22], [10, 19]], '#fb7185');
    s += lpF([[16, 13], [20, 22], [14, 19]], '#f43f5e');
    s += lpF([[12, 3], [19, 7], [19, 14], [12, 18], [5, 14], [5, 7]], '#fbbf24');
    s += lpF([[12, 5], [17, 8], [17, 13], [12, 16], [7, 13], [7, 8]], '#fde68a');
    s += lpF([[12, 7], [14.5, 11], [9.5, 11]], '#f59e0b');
  } else {
    s += lpF([[4, 20], [4, 9], [9, 14], [12, 6], [15, 14], [20, 9], [20, 20]], '#fbbf24');
    s += lpF([[4, 20], [12, 17], [20, 20]], '#fcd34d');
    s += lpF([[12, 6], [15, 14], [12, 17]], '#f59e0b');
    s += lpF([[4, 20], [12, 17], [4, 17]], '#fde68a');
  }
  return s + '</svg>';
}

/* ---------- 低多边形花园场景 ---------- */
var POMO_FRUITS = [[186, 278, 18], [294, 266, 19], [212, 318, 16], [272, 312, 17], [164, 300, 14], [322, 296, 15], [240, 246, 18], [240, 326, 15]];
function lpSceneBack() {
  var s = '';
  s += '<g class="lp-sun">' + lpSun(70, 70, 25) + '</g>';
  s += '<g class="lp-moon">' + lpMoon(70, 70, 24) + '</g>';
  s += lpCloud(164, 66, 1) + lpCloud(392, 96, 0.78) + lpCloud(306, 40, 0.55);
  s += lpC([[0, 302], [96, 182], [200, 302]], 'lp-hill-1');
  s += lpC([[96, 182], [200, 302], [146, 302]], 'lp-hill-1b');
  s += lpC([[206, 302], [352, 168], [480, 302]], 'lp-hill-2');
  s += lpC([[352, 168], [480, 302], [410, 302]], 'lp-hill-2b');
  s += lpC([[30, 302], [180, 224], [316, 302]], 'lp-hill-3');
  s += lpC([[180, 224], [316, 302], [238, 302]], 'lp-hill-3b');
  s += lpC([[300, 302], [402, 236], [480, 302]], 'lp-hill-4');
  s += lpC([[0, 302], [480, 302], [480, 360], [0, 360]], 'lp-ground');
  s += lpC([[0, 302], [150, 302], [74, 360], [0, 360]], 'lp-ground-b');
  s += lpC([[330, 302], [480, 302], [480, 360], [396, 360]], 'lp-ground-b');
  s += lpC([[78, 350], [150, 322], [240, 314], [330, 322], [402, 350], [402, 356], [78, 356]], 'lp-soil');
  s += lpC([[150, 322], [240, 314], [240, 336], [176, 342]], 'lp-soil-a');
  s += lpC([[240, 314], [330, 322], [318, 342], [240, 336]], 'lp-soil-b');
  s += lpC([[78, 350], [150, 322], [176, 342], [120, 352]], 'lp-soil-c');
  s += lpC([[330, 322], [402, 350], [354, 352], [318, 342]], 'lp-soil-d');
  s += lpC([[176, 342], [240, 336], [318, 342], [300, 352], [200, 352]], 'lp-soil-a');
  s += lpF([[150, 322], [176, 316], [196, 324]], '#86efac');
  s += lpF([[240, 314], [264, 318], [282, 326]], '#4ade80');
  s += lpF([[300, 322], [324, 318], [340, 328]], '#86efac');
  return s;
}
function lpPlantBody(n, st) {
  var s = '', chain, widths = [], leaves = [], flowers = [], i, topY;
  if (n === 0) {
    s += lpF([[224, 344], [258, 336], [254, 350], [228, 352]], '#7c4a2d');
    s += lpF([[224, 344], [258, 336], [246, 346], [230, 347]], '#b58150');
    s += lpF([[236, 340], [246, 316], [252, 334]], '#4ade80');
    s += lpF([[242, 340], [252, 318], [255, 332]], '#22c55e');
    s += lpF([[241, 340], [249, 326], [251, 336]], '#86efac');
    s += lpF([[230, 342], [238, 336], [233, 345]], '#6b4428');
    return s;
  }
  if (st.key === 'sprout') {
    if (n === 1) { chain = [[240, 338], [239, 324], [240, 310]]; widths = [5, 3.4, 2.2]; }
    else { chain = [[240, 338], [238, 322], [242, 306], [239, 296]]; widths = [5, 4, 3, 2.2]; }
  } else if (st.key === 'seedling') {
    topY = n === 3 ? 288 : (n === 4 ? 278 : 268);
    chain = [[240, 338], [238, 320], [242, 302], [238, 284], [240, topY]];
    widths = [6, 4.8, 3.8, 2.8, 2.1];
  } else if (st.key === 'bloom') {
    chain = [[240, 338], [238, 316], [242, 294], [237, 272], [241, 252], [239, 236]];
    widths = [6.4, 5.4, 4.6, 3.6, 2.8, 2.1];
  } else if (st.key === 'green') {
    chain = [[240, 338], [237, 314], [242, 290], [236, 266], [241, 242], [237, 220], [240, 204]];
    widths = [6.8, 5.8, 4.8, 4, 3.2, 2.6, 2];
  } else {
    chain = [[240, 338], [237, 312], [242, 286], [236, 260], [241, 234], [237, 210], [240, 190]];
    widths = [7, 6, 5, 4.2, 3.4, 2.7, 2.1];
  }
  for (i = 0; i < chain.length - 1; i++) {
    s += lpStem(chain[i][0], chain[i][1], chain[i + 1][0], chain[i + 1][1], widths[i], widths[i + 1],
      i % 2 ? '#15803d' : '#16a34a', i % 2 ? '#22c55e' : '#4ade80');
  }
  if (st.key === 'bloom' || st.key === 'green' || st.key === 'harvest') {
    s += lpStem(240, 300, 206, 284, 2.6, 1.7, '#15803d', '#22c55e');
    s += lpStem(240, 278, 286, 264, 2.6, 1.7, '#166534', '#4ade80');
    if (st.key === 'green' || st.key === 'harvest') {
      s += lpStem(240, 252, 198, 238, 2.2, 1.5, '#15803d', '#22c55e');
      s += lpStem(240, 228, 292, 216, 2.2, 1.5, '#166534', '#4ade80');
    }
  }
  if (st.key === 'sprout') {
    leaves = [[240, 314, -42, 0.85], [240, 314, 42, 0.85]];
    if (n === 2) leaves.push([240, 300, 0, 0.76]);
  } else if (st.key === 'seedling') {
    leaves = [[240, 314, -46, 1.2], [240, 300, 44, 1.22], [240, 284, -44, 1.12], [240, 272, 40, 1.04]];
    if (n >= 4) leaves.push([240, 260, -38, 0.94]);
    if (n >= 5) leaves.push([240, 250, 34, 0.86]);
  } else {
    leaves = [
      [240, 318, -48, 1.24], [240, 304, 46, 1.28], [240, 288, -50, 1.28], [240, 272, 48, 1.22],
      [240, 254, -46, 1.16], [240, 238, 44, 1.1], [240, 222, -40, 1.02],
      [208, 282, -24, 1.06], [272, 262, 24, 1.04], [200, 238, -18, 0.94], [288, 216, 18, 0.9]
    ];
    if (st.key === 'green') leaves.push([240, 208, 30, 0.94], [240, 206, -32, 0.88]);
    if (st.key === 'harvest') leaves.push([240, 206, 32, 0.98], [240, 198, -34, 0.94], [254, 186, 22, 0.76]);
  }
  for (i = 0; i < leaves.length; i++) s += lpLeaf(leaves[i][0], leaves[i][1], leaves[i][2], leaves[i][3], i);
  if (st.key === 'bloom') {
    flowers = [[198, 268], [286, 252], [216, 230], [270, 222], [240, 206]];
    var fn = Math.min(2 + (n - 6), 5);
    for (i = 0; i < fn; i++) s += lpFlower(flowers[i][0], flowers[i][1], 1.15);
    s += lpF([[240, 232], [236, 222], [244, 224]], '#4ade80');
  }
  if (st.key === 'green' || st.key === 'harvest') {
    var keep = Math.min(n, 8), ripe = st.key === 'harvest';
    for (i = 0; i < keep; i++) s += lpFruit(POMO_FRUITS[i][0], POMO_FRUITS[i][1], POMO_FRUITS[i][2], !ripe);
    if (n > 8) s += '<text class="plus" x="362" y="196">+' + (n - 8) + '</text>';
  }
  return s;
}
function pomoPlantSVGLegacy(n) {
  var st = pomoStage(n);
  var s = '<svg class="pomo-plant lp-scene" viewBox="0 0 480 360" role="img" aria-label="低多边形番茄花园：' + esc(st.name) + '">';
  s += lpSceneBack();
  s += lpSign(366, 306);
  s += lpPlantBody(n, st);
  s += lpButterfly(330, 128, 0.95);
  s += lpLadybug(300, 344, 0.85);
  s += lpGrass(116, 340, 1.1) + lpGrass(148, 346, 0.85) + lpGrass(352, 340, 1) + lpGrass(382, 346, 0.8) + lpGrass(212, 350, 0.9);
  return s + '</svg>';
}

/* 计时器：只更新局部 DOM，不每秒 render() */
function pomoEnsureTimer() {
  if (POMO.iv) return;
  if (typeof setInterval !== 'function') return;
  POMO.iv = setInterval(pomoTick, 1000);
}
function pomoPaint() {
  var tEl = $('#pomoTime');
  if (tEl) tEl.textContent = pomoMMSS(POMO.remain);
  var pEl = $('#pomoPhase');
  if (pEl) pEl.textContent = POMO.phase === 'focus' ? '专注 25:00' : '休息 05:00';
  var segs = document.querySelectorAll ? document.querySelectorAll('#pomoRing .pomo-seg') : [];
  if (segs && segs.length) {
    var litN = pomoLitCount(), si;
    for (si = 0; si < segs.length; si++) {
      if (segs[si].classList) segs[si].classList.toggle('lit', si < litN);
    }
  }
  var panel = $('#pomoPanel');
  if (panel && panel.setAttribute) panel.setAttribute('data-phase', POMO.phase);
  var el = $('#pomoElapsed');
  if (el) el.textContent = pomoElapsedText();
  var st = $('#pomoStartBtn'), pa = $('#pomoPauseBtn');
  if (st) {
    st.textContent = (!POMO.running && (POMO.elapsed > 0 || POMO.remain < POMO.total)) ? '继续' : '开始专注';
    if (st.classList) st.classList.toggle('hide', POMO.running);
  }
  if (pa && pa.classList) pa.classList.toggle('hide', !POMO.running);
  var fin = document.querySelector('[data-act="pomoFinish"]');
  if (fin) fin.disabled = !(POMO.phase === 'focus' && POMO.elapsed >= 60);
}
function pomoTick() {
  if (!POMO.running) return;
  POMO.remain = Math.max(0, POMO.remain - 1);
  if (POMO.phase === 'focus') POMO.elapsed++;
  pomoPaint();
  if (POMO.remain <= 0) pomoComplete();
}
function pomoComplete() {
  if (POMO.phase === 'focus') {
    var task = POMO.task || '自由专注';
    POMO.phase = 'break'; POMO.total = POMO_BREAK_SEC; POMO.remain = POMO_BREAK_SEC; POMO.elapsed = 0; POMO.running = true;
    recordPomo(25, task);
    pomoPaint();
  } else {
    POMO.phase = 'focus'; POMO.total = POMO_FOCUS_SEC; POMO.remain = POMO_FOCUS_SEC; POMO.elapsed = 0; POMO.running = false;
    toast('休息结束，继续下一个番茄 🍅');
    if (state.view === 'garden') render(); else pomoPaint();
  }
}
function recordPomo(min, task) {
  var p = ensurePomo();
  var m = Math.max(1, Math.round(min || 0));
  p.sessions.push({ date: todayISO(), ts: Date.now(), min: m, task: task || '自由专注' });
  p.totalMin = (p.totalMin || 0) + m;
  p.toms = (p.toms || 0) + 1;
  save();
  toast('🍅 +1 番茄，累计 ' + p.toms + ' 颗');
  if (state.view === 'garden') {
    render();
    setTimeout(function () {
      var g = document.getElementById('gardenScene');
      if (g) { g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); }
    }, 60);
  }
}
function pomoStart() {
  if (POMO.running) return;
  var sel = $('#pomoTask');
  if (sel && sel.value) POMO.task = sel.value;
  POMO.running = true;
  pomoEnsureTimer();
  pomoPaint();
}
function pomoPause() {
  POMO.running = false;
  pomoPaint();
}
function pomoReset() {
  POMO.phase = 'focus'; POMO.total = POMO_FOCUS_SEC; POMO.remain = POMO_FOCUS_SEC; POMO.elapsed = 0; POMO.running = false;
  if (state.view === 'garden') render(); else pomoPaint();
}
function pomoFinish() {
  if (POMO.phase !== 'focus' || POMO.elapsed < 60) { toast('专注满 1 分钟才能记录'); return; }
  var mins = Math.floor(POMO.elapsed / 60), task = POMO.task || '自由专注';
  POMO.phase = 'focus'; POMO.total = POMO_FOCUS_SEC; POMO.remain = POMO_FOCUS_SEC; POMO.elapsed = 0; POMO.running = false;
  recordPomo(mins, task);
  pomoPaint();
}
function pomoSkipBreak() {
  if (POMO.phase !== 'break') return;
  POMO.phase = 'focus'; POMO.total = POMO_FOCUS_SEC; POMO.remain = POMO_FOCUS_SEC; POMO.elapsed = 0; POMO.running = false;
  toast('已跳过休息');
  if (state.view === 'garden') render(); else pomoPaint();
}

/* 任务下拉：今日计划任务 + 自由专注 */
function pomoTaskOptions(sel) {
  var day = PLANMAP[todayISO()], labels = [];
  if (day && day.tasks) day.tasks.forEach(function (t) { var lb = t.label || ''; if (lb && labels.indexOf(lb) < 0) labels.push(lb); });
  if (labels.indexOf('自由专注') < 0) labels.push('自由专注');
  if (sel && labels.indexOf(sel) < 0) labels.push(sel);
  return labels.map(function (lb) {
    return '<option value="' + esc(lb) + '"' + (lb === sel ? ' selected' : '') + '>' + esc(lb) + '</option>';
  }).join('');
}
function pomoWeekLabel() {
  var ws = pomoWeekStart(), a = parseISO(ws), b = parseISO(pomoShift(ws, 6));
  return (a.getMonth() + 1) + '/' + a.getDate() + ' – ' + (b.getMonth() + 1) + '/' + b.getDate();
}
var POMO_DOW = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
function pomoWeekHTML() {
  var ws = pomoWeekStart(), t = todayISO(), total = 0, cols = '';
  for (var i = 0; i < 7; i++) {
    var d = pomoShift(ws, i), c = pomoDayCount(d), dd = parseISO(d);
    total += c;
    var cells = '';
    for (var j = 0; j < 6; j++) cells += '<span class="wg-cell' + (j < c ? ' on' : '') + '">' + (j < c ? gsMiniTomato() : '') + '</span>';
    cols += '<div class="wg-col' + (d === t ? ' today' : '') + '" title="' + d + ' · ' + c + ' 颗番茄">' +
      '<div class="wg-dow"><b>' + POMO_DOW[i] + '</b>' + (dd.getMonth() + 1) + '/' + dd.getDate() + '</div>' +
      '<div class="wg-cells">' + cells + '</div>' +
      '<div class="wg-n' + (c ? '' : ' zero') + '">' + c + '<span>颗</span></div></div>';
  }
  var todayN = pomoDayCount(t);
  return '<div class="card pad pomo-week"><div class="h"><h2>本周花园</h2><div class="right"><span class="badge">' + pomoWeekLabel() + '</span><span class="badge pri">本周 ' + total + ' 颗</span></div></div>' +
    '<div class="wg-scroll"><div class="wg-grid">' + cols + '</div></div>' +
    '<div class="wg-foot">今日已种 <b>' + todayN + '</b> 颗' + (total !== todayN ? ' · 本周已种 <b>' + total + '</b> 颗' : '') + '</div></div>';
}
function pomoAchHTML() {
  var p = ensurePomo(), maxDay = pomoMaxDay(), sk = pomoStreak();
  var list = [
    { ico: 'tomato', name: '第一颗番茄', cond: '累计种下 1 颗', on: p.toms >= 1, prog: p.toms + ' / 1' },
    { ico: 'sprout', name: '单日 3 颗', cond: '一天种下 3 颗', on: maxDay >= 3, prog: '最多 ' + maxDay + ' / 3' },
    { ico: 'leaf', name: '单日 6 颗', cond: '一天种下 6 颗', on: maxDay >= 6, prog: '最多 ' + maxDay + ' / 6' },
    { ico: 'flame', name: '连续 7 天', cond: '连续 7 天有专注', on: sk >= 7, prog: sk + ' / 7 天' },
    { ico: 'medal', name: '累计 50 颗', cond: '累计种下 50 颗', on: p.toms >= 50, prog: p.toms + ' / 50' },
    { ico: 'crown', name: '累计 100 颗', cond: '累计种下 100 颗', on: p.toms >= 100, prog: p.toms + ' / 100' }
  ];
  var got = list.filter(function (x) { return x.on; }).length;
  var html = '<div class="card pad"><div class="h"><h2>成就徽章</h2><div class="right small dim">' + got + ' / ' + list.length + ' 已达成</div></div><div class="ach-grid">';
  list.forEach(function (a) {
    html += '<div class="ach' + (a.on ? ' on' : '') + '"><div class="ach-ico">' + lpBadgeIcon(a.ico) + '</div><div class="ach-main">' +
      '<div class="ach-t">' + a.name + '</div>' +
      '<div class="ach-c">' + a.cond + ' · ' + (a.on ? '已达成' : a.prog) + '</div></div></div>';
  });
  return html + '</div></div>';
}
function pomoRecentHTML() {
  var p = ensurePomo();
  var list = p.sessions.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 6);
  var html = '<div class="card pad pomo-recent"><div class="h"><h2>最近收获</h2><div class="right"><span class="badge">共 ' + p.sessions.length + ' 条记录</span></div></div>';
  if (!list.length) return html + '<div class="empty" style="padding:26px 10px"><div class="big">' + lpMiniTomato('lp-empty-tom') + '</div>还没有记录，完成第一个番茄后会自动出现在这里。</div></div>';
  html += '<div class="pomo-logs">';
  list.forEach(function (s) {
    var d = parseISO(s.date), t = new Date(s.ts || Date.now());
    var task = String(s.task || '自由专注');
    if (task.length > 28) task = task.slice(0, 28) + '…';
    html += '<div class="pomo-log"><span class="pl-dot">' + lpMiniTomato('') + '</span><span class="pl-main">' + esc(task) + '</span>' +
      '<span class="pl-meta">' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) + '</span>' +
      '<span class="badge">' + (s.min || 0) + ' 分钟</span></div>';
  });
  return html + '</div></div>';
}
function pomoRulesHTML() {
  return '<div class="card pad"><div class="h"><h2>怎么种番茄</h2></div><div class="pomo-rules">' +
    '<div class="pr-row"><b>25 + 5</b><span>专注 25 分钟，自动进入 5 分钟休息；休息结束后回到待开始。</span></div>' +
    '<div class="pr-row"><b>自动入账</b><span>一个完整专注段 = 1 颗番茄；切到别的页面也会继续计时。</span></div>' +
    '<div class="pr-row"><b>提前结束</b><span>专注满 1 分钟后可「结束并记录」，按实际分钟数入账。</span></div>' +
    '<div class="pr-row"><b>成长阶段</b><span>0-2 种子/嫩芽 → 3-5 幼苗 → 6-10 开花 → 11-19 青果 → 20+ 红果满藤。</span></div>' +
    '<div class="pr-row"><b>连续专注</b><span>一天至少完成 1 颗就算打卡，连续天数见顶部统计卡。</span></div>' +
    '</div></div>';
}
function viewGarden() {
  var p = ensurePomo(), t = todayISO(), st = pomoStage(p.toms);
  var todayN = pomoDayCount(t), weekN = pomoWeekCount(), sk = pomoStreak();
  var hours = p.totalMin >= 60 ? (Math.round(p.totalMin / 6) / 10) + ' 小时' : '';
  var html = '<div class="grid g4 pomo-stats">' +
    statCard(todayN + ' 颗', '今日番茄', '每颗 25 分钟专注') +
    statCard(weekN + ' 颗', '本周番茄', '周一 → 周日') +
    statCard(p.totalMin + ' 分钟', '累计专注', hours ? '合计约 ' + hours : '从第一颗开始') +
    statCard(sk + ' 天', '连续专注', sk ? '保持连续' : '今天还没种') +
    '</div>';

  var paused = !POMO.running && (POMO.elapsed > 0 || POMO.remain < POMO.total);
  var finOK = POMO.phase === 'focus' && POMO.elapsed >= 60;
  var stageNo = [0, 1, 3, 6, 11, 20].indexOf(st.from) + 1;
  if (stageNo < 1) stageNo = 1;

  var timerCard = '<div class="card pad pomo-timer" id="pomoPanel" data-phase="' + POMO.phase + '">' +
      '<div class="h"><h2>番茄钟</h2><div class="right"><span class="badge ' + (POMO.phase === 'focus' ? 'bad' : 'ok') + '">' + (POMO.phase === 'focus' ? '25 分钟专注' : '5 分钟休息') + '</span></div></div>' +
      '<div class="pomo-task"><span class="small dim">这次专注</span><select class="input" id="pomoTask">' + pomoTaskOptions(POMO.task) + '</select></div>' +
      '<div class="pomo-ring-wrap"><svg class="pomo-ring" viewBox="0 0 200 200" aria-hidden="true">' +
        pomoRingSVG() +
      '</svg><div class="pomo-center">' +
        pomoIconSVG() +
        '<div class="pomo-phase" id="pomoPhase">' + (POMO.phase === 'focus' ? '专注 25:00' : '休息 05:00') + '</div>' +
        '<div class="pomo-time" id="pomoTime">' + pomoMMSS(POMO.remain) + '</div>' +
        '<div class="pomo-sub">' + (POMO.phase === 'focus' ? '25 分钟 = 1 颗番茄' : '起来走走，喝口水') + '</div>' +
      '</div></div>' +
      '<div class="pomo-elapsed" id="pomoElapsed">' + pomoElapsedText() + '</div>' +
      '<div class="pomo-btns">' +
        '<button class="btn' + (POMO.running ? ' hide' : '') + '" id="pomoStartBtn" data-act="pomoStart">' + (paused ? '继续' : '开始专注') + '</button>' +
        '<button class="btn' + (POMO.running ? '' : ' hide') + '" id="pomoPauseBtn" data-act="pomoPause">暂停</button>' +
        '<button class="btn ghost" data-act="pomoReset">重置</button>' +
        (POMO.phase === 'break' ? '<button class="btn ghost" data-act="pomoSkipBreak">跳过休息</button>' : '') +
        '<button class="btn ghost" data-act="pomoFinish"' + (finOK ? '' : ' disabled') + '>结束并记录</button>' +
      '</div>' +
      '<div class="pomo-tip">每完成一个 25 分钟专注，花园里就多 1 颗番茄；也可提前「结束并记录」，按实际专注分钟数入账（满 1 分钟才可记录）。</div>' +
    '</div>';

  var sideStats = '<div class="gs-stats">' +
      '<div><b>' + todayN + '</b><span>今日</span></div>' +
      '<div><b>' + weekN + '</b><span>本周</span></div>' +
      '<div><b>' + sk + '</b><span>连续天数</span></div>' +
    '</div>';

  var sideBar = '<div class="gs-progress">' +
      '<div class="gs-progress-top"><span>阶段成长</span><b>' + (st.next ? (p.toms - st.from) + ' / ' + (st.next - st.from) + ' 颗' : '已满级') + '</b></div>' +
      '<div class="bar"><i style="width:' + (st.next ? pct(p.toms - st.from, st.next - st.from) : 100) + '%"></i></div>' +
      '<div class="small dim">' + (st.next ? '再种 ' + (st.next - p.toms) + ' 颗番茄进入下一阶段' : '已到最高阶段，享受你的丰收吧') + '</div>' +
    '</div>';

  var gardenHero = '<div class="card pad garden-hero">' +
      '<div class="h"><h2>成长花园</h2><div class="right"><span class="badge violet">' + st.name + '</span><span class="badge">累计 ' + p.toms + ' 颗</span></div></div>' +
      '<div class="garden-hero-grid">' +
        '<div class="garden-scene-wrap" id="gardenScene">' + pomoPlantSVG(p.toms) +
          '<div class="garden-stage-chip"><b>' + st.name + '</b><span>' + (st.next ? '还差 ' + (st.next - p.toms) + ' 颗升级' : '已满级') + '</span></div>' +
          '<div class="garden-count-chip">🍅 ' + p.toms + ' 颗</div>' +
        '</div>' +
        '<div class="garden-side">' +
          '<div class="gs-level"><span class="gs-step">阶段 ' + stageNo + ' / 6</span><b>' + st.name + '</b><p>' + st.tip + '</p></div>' +
          sideBar + sideStats +
          '<div class="gs-note">每完成 1 个 25 分钟专注，就种下 1 颗番茄；坚持得越久，花园会从种子一路长到红果满藤。</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  html += gardenHero;
  html += '<div class="pomo-top">' + timerCard + pomoWeekHTML() + '</div>';
  html += '<div style="margin-top:16px">' + pomoAchHTML() + '</div>';
  html += '<div class="grid g2 pomo-extra">' + pomoRecentHTML() + pomoRulesHTML() + '</div>';
  return {
    title: '番茄园', sub: '专注 25 分钟 = 1 颗番茄 · 累计 ' + p.toms + ' 颗',
    chips: '<span class="chip">今日 <b>' + todayN + '</b> 颗</span><span class="chip">连续 <b>' + sk + '</b> 天</span><span class="chip">累计 <b>' + p.totalMin + '</b> 分钟</span>',
    html: html,
    after: function () { pomoPaint(); }
  };
}

/* ?demo=1 演示数据：过去 7 天每天 2–6 颗 + 今天 3 颗（仅当还没有任何番茄记录时） */
function pomoInitDemo() {
  var search = '', hash = '';
  try { search = String(location.search || ''); } catch (e) { search = ''; }
  try { hash = String(location.hash || '').toLowerCase(); } catch (e) { hash = ''; }
  /* 截图辅助：?demo=1&theme=dark，或 #garden-demo-dark（file:// 下查询串不可靠，优先用 hash） */
  if (/[?&]theme=dark(?:&|$)/.test(search) || /(?:^|-)dark(?:-|$)/.test(hash)) DB.settings.theme = 'dark';
  var demoOn = /[?&]demo=1(?:&|$)/.test(search) || /(?:^|-)demo(?:-|$)/.test(hash);
  if (!demoOn) return;
  var p = ensurePomo();
  if (p.sessions.length) return;
  var pattern = [5, 3, 6, 4, 2, 5, 4], i, j, day, labels;
  for (i = 7; i >= 1; i--) {
    day = addDays(-i);
    labels = [];
    if (PLANMAP[day]) PLANMAP[day].tasks.forEach(function (x) { if (x.label) labels.push(x.label); });
    for (j = 0; j < pattern[7 - i]; j++) {
      p.sessions.push({ date: day, ts: parseISO(day).getTime() + (19 * 60 + j * 20) * 60000, min: 25, task: labels.length ? labels[j % labels.length] : '自由专注' });
    }
  }
  labels = [];
  if (PLANMAP[todayISO()]) PLANMAP[todayISO()].tasks.forEach(function (x) { if (x.label) labels.push(x.label); });
  for (j = 0; j < 3; j++) {
    p.sessions.push({ date: todayISO(), ts: Date.now() - j * 25 * 60000, min: 25, task: labels.length ? labels[j % labels.length] : '自由专注' });
  }
  p.totalMin = p.sessions.reduce(function (a, s) { return a + (s.min || 0); }, 0);
  p.toms = p.sessions.length;
  /* 演示模式：让计时器停在“已专注 9 分钟”，环上有点亮段，截图更生动 */
  POMO.remain = POMO.total - 9 * 60;
  POMO.elapsed = 9 * 60;
  save();
}

/* ---------------- 视图：资料 ---------------- */
var CAT_ORDER = ['讲义', '题库', '答案', '模考-题目', '模考-答案', '工具-公式表', '工具-知识图谱', '工具-道德手册', '工具-词汇手册', '工具-查表', '工具-计算器说明书', '总结-知识精编', '参考-考纲'];
/* ============================================================
   学习日记 · 心情与状态记录
   ============================================================ */
var DIARY_MOODS = [
  { e: '😫', label: '崩溃' },
  { e: '😕', label: '疲惫' },
  { e: '😐', label: '一般' },
  { e: '🙂', label: '不错' },
  { e: '🤩', label: '超棒' }
];
var DIARY_ENERGY_LABEL = ['没力气', '偏低', '一般', '有精神', '满电'];
var diaryDraft = null;

function ensureDiaryDraft() {
  var t = todayISO();
  if (diaryDraft && diaryDraft.date === t) return diaryDraft;
  var e = DB.diary && DB.diary[t];
  diaryDraft = {
    date: t,
    mood: e ? (e.mood || 0) : 0,
    energy: e ? (e.energy || 0) : 0,
    note: e ? (e.note || '') : '',
    saved: !!e
  };
  return diaryDraft;
}
function diarySave(d, silent) {
  if (!DB.diary) DB.diary = {};
  var t = d.date || todayISO();
  DB.diary[t] = { mood: d.mood || 0, energy: d.energy || 0, note: (d.note || '').trim(), ts: Date.now() };
  save();
  if (!silent) toast('📝 今日日记已保存');
}
function diaryEditorHTML(opts) {
  opts = opts || {};
  var d = ensureDiaryDraft();
  var moods = DIARY_MOODS.map(function (m, i) {
    return '<button class="dmood' + (d.mood === i + 1 ? ' on' : '') + '" data-act="diaryMood" data-mood="' + (i + 1) + '" title="' + m.label + '">' +
      '<span class="de">' + m.e + '</span><span class="dl">' + m.label + '</span></button>';
  }).join('');
  var energy = DIARY_ENERGY_LABEL.map(function (lb, i) {
    return '<button class="denergy' + (d.energy === i + 1 ? ' on' : '') + '" data-act="diaryEnergy" data-energy="' + (i + 1) + '" title="' + lb + '">' +
      '<i style="height:' + (6 + i * 4) + 'px"></i></button>';
  }).join('');
  var body =
    '<div class="diary-q">今天学得怎么样？</div>' +
    '<div class="diary-moods">' + moods + '</div>' +
    '<div class="diary-energy-row"><span class="small dim">精力值</span><div class="diary-energy">' + energy + '</div>' +
    '<span class="small dim">' + (d.energy ? DIARY_ENERGY_LABEL[d.energy - 1] : '未选') + '</span></div>' +
    '<textarea class="diary-note" id="diaryNote" placeholder="今天最有收获的一点 / 卡住的地方 / 明天第一件事……（写一句就够，坚持比详细更重要）">' + esc(d.note) + '</textarea>' +
    '<div class="diary-save-row"><span class="small dim">' + (d.saved ? '已记录 · 可随时修改' : '记录会保存在本机，换电脑可用设置里的导出') + '</span>' +
    '<button class="btn sm" data-act="diarySave">' + (d.saved ? '更新日记' : '保存今日日记') + '</button></div>';
  if (!opts.withTitle) return body;
  return '<div class="card pad diary-card"><div class="h"><h2>今日学习日记</h2><div class="right">' +
    '<button class="btn ghost sm" data-act="nav" data-nav="diary">查看全部</button></div></div>' + body + '</div>';
}
function todayBoardHTML(done, total, due) {
  var p = ensurePomo(), t = todayISO();
  var todayN = pomoDayCount(t), weekN = pomoWeekCount();
  var diaryCount = Object.keys(DB.diary || {}).length;
  return '<div class="card pad board-card"><div class="h"><h2>今日看板</h2><div class="right small dim">' +
    pct(done, total) + '% 完成</div></div>' +
    '<div class="board-list">' +
      '<div class="board-row"><div><b>今天还剩 ' + Math.max(0, total - done) + ' 项任务</b><span>预计 ' + due.length + ' 道错题待复习</span></div>' +
        (due.length ? '<button class="btn sm" data-act="review">开始复习</button>' : '<button class="btn ghost sm" data-act="nav" data-nav="plan">看计划</button>') + '</div>' +
      '<div class="board-row"><div><b>番茄园 · 今日 ' + todayN + ' 颗</b><span>本周 ' + weekN + ' 颗 · 累计 ' + (p.toms || 0) + ' 颗</span></div>' +
        '<button class="btn ghost sm" data-act="nav" data-nav="garden">去种番茄</button></div>' +
      '<div class="board-row"><div><b>日记已写 ' + diaryCount + ' 天</b><span>心情和状态也是学习数据</span></div>' +
        '<button class="btn ghost sm" data-act="nav" data-nav="diary">写/看日记</button></div>' +
      '<div class="board-row"><div><b>错题本 ' + wrongCount() + ' 道</b><span>做错的题会按 1/3/7/15/30 天回来</span></div>' +
        '<button class="btn ghost sm" data-act="nav" data-nav="wrong">去错题本</button></div>' +
    '</div></div>';
}
function weekReportHTML() {
  var ws = weekStart(todayISO());
  var we = addDaysTo(ws, 6);
  var days = PLAN.filter(function (d) { return d.date >= ws && d.date <= we; });
  var tot = 0, done = 0;
  days.forEach(function (d) { tot += d.tasks.length; done += dayDoneCount(d.date); });
  var weekAnswers = 0, weekOk = 0;
  var wsTs = parseISO(ws).getTime();
  Object.keys(DB.answers).forEach(function (id) {
    var a = DB.answers[id];
    if (a && a.ts >= wsTs) { weekAnswers++; if (a.ok) weekOk++; }
  });
  var pomoWeekMin = 0;
  ensurePomo().sessions.forEach(function (s) { if (s && s.date >= ws) pomoWeekMin += (s.min || 0); });
  var diaryWeek = 0;
  Object.keys(DB.diary || {}).forEach(function (d) { if (d >= ws) diaryWeek++; });
  var moodAvg = 0, mN = 0;
  Object.keys(DB.diary || {}).forEach(function (d) {
    if (d >= ws && DB.diary[d].mood) { moodAvg += DB.diary[d].mood; mN++; }
  });
  var rate = pct(done, tot);
  var elapsed = days.filter(function (d) { return d.date <= todayISO(); }).length;
  var summary = elapsed <= 1 ? '新的一周刚开始，把今天的任务完成就是好开头。' :
    rate >= 90 ? '这周执行得非常稳，保持节奏就好。' :
    rate >= 70 ? '整体节奏不错，抽一天把落后的部分补上。' :
    rate >= 40 ? '完成了大半，下周把任务拆得更小一点。' :
    '这周有点被现实打断，别焦虑，从今天的最小任务重新开始。';
  return '<div class="card pad week-report"><div class="h"><h2>本周学习报告</h2><div class="right small dim">' + ws + ' 起 · 自动生成</div></div>' +
    '<div class="week-grid">' +
      '<div><b>' + done + ' / ' + tot + '</b><span>任务完成</span></div>' +
      '<div><b>' + weekAnswers + '</b><span>本周做题</span></div>' +
      '<div><b>' + pct(weekOk, weekAnswers) + '%</b><span>本周正确率</span></div>' +
      '<div><b>' + pomoWeekMin + '</b><span>专注分钟</span></div>' +
      '<div><b>' + diaryWeek + '</b><span>记录天数</span></div>' +
      '<div><b>' + (mN ? (moodAvg / mN).toFixed(1) : '—') + '</b><span>平均心情</span></div>' +
    '</div>' +
    '<div class="week-summary">' + summary + '</div></div>';
}
function viewDiary() {
  var d = ensureDiaryDraft();
  var dates = Object.keys(DB.diary || {}).sort().reverse();
  var count = dates.length;
  var moodSum = 0, moodN = 0, eSum = 0, eN = 0;
  dates.forEach(function (k) {
    var e = DB.diary[k];
    if (e && e.mood) { moodSum += e.mood; moodN++; }
    if (e && e.energy) { eSum += e.energy; eN++; }
  });
  var sk = 0, cur = todayISO();
  for (var i = 0; i < 365; i++) {
    if (DB.diary[cur]) { sk++; cur = addDaysTo(cur, -1); } else break;
  }
  var html = '<div class="grid g4" style="margin-bottom:16px">' +
    statCard(count + ' 天', '已记录日记', '心情 + 状态 + 一句感悟') +
    statCard(sk + ' 天', '连续记录', sk ? '今天也写一句吧' : '从今天开始') +
    statCard(moodN ? (moodSum / moodN).toFixed(1) : '—', '平均心情', moodN ? '1–5 分' : '还没有数据') +
    statCard(eN ? (eSum / eN).toFixed(1) : '—', '平均精力', eN ? '1–5 分' : '还没有数据') +
    '</div>';
  html += '<div class="card pad" style="margin-bottom:16px"><div class="h"><h2>今天的日记</h2><div class="right small dim">' +
    fmtDate(todayISO()) + '</div></div>' + diaryEditorHTML({}) + '</div>';
  html += '<div class="card pad"><div class="h"><h2>日记时间线</h2><div class="right small dim">共 ' + count + ' 条</div></div>';
  if (!count) {
    html += '<div class="empty" style="padding:28px 10px"><div class="big">📖</div>还没有日记。今天先写一句：今天最难的一个概念是什么？</div>';
  } else {
    html += '<div class="diary-list">';
    dates.slice(0, 60).forEach(function (k) {
      var e = DB.diary[k] || {};
      var dow = '日一二三四五六'[parseISO(k).getDay()];
      var doneN = dayDoneCount(k);
      var totN = (PLANMAP[k] && PLANMAP[k].tasks.length) || 0;
      var toms = pomoDayCount(k);
      html += '<div class="diary-entry">' +
        '<div class="de-date"><b>' + (parseISO(k).getMonth() + 1) + '/' + parseISO(k).getDate() + '</b><span>周' + dow + '</span></div>' +
        '<div class="de-body"><div class="de-top"><span class="de-mood">' + (e.mood ? DIARY_MOODS[e.mood - 1].e : '·') + '</span>' +
          '<span class="de-mlabel">' + (e.mood ? DIARY_MOODS[e.mood - 1].label : '未评分') + '</span>' +
          '<span class="de-meta">精力 ' + (e.energy || '—') + ' · 任务 ' + doneN + '/' + totN + ' · 番茄 ' + toms + ' 颗</span></div>' +
          '<div class="de-note">' + (e.note ? esc(e.note) : '<span class="dim">（未写文字）</span>') + '</div>' +
        '</div></div>';
    });
    html += '</div>';
  }
  html += '</div>';
  return { title: '日记', sub: '记录每天的心情、状态和一句学习感悟', chips: '<span class="chip">已记录 <b>' + count + '</b> 天</span>', html: html };
}
function addDaysTo(isoDate, n) {
  var d = parseISO(isoDate);
  d.setDate(d.getDate() + n);
  return iso(d);
}

/* ============================================================
   演示数据（用于截图展示“有一定进度”的状态，不落盘）
   ============================================================ */
function seedDemoPomo() {
  if (DB.pomo && DB.pomo.toms) return;
  var t = todayISO(), sessions = [], total = 0;
  var plan = [3, 5, 4, 6, 5, 4, 5];
  for (var d = 6; d >= 0; d--) {
    var date = addDaysTo(t, -d);
    var n = plan[6 - d];
    for (var i = 0; i < n; i++) {
      sessions.push({ date: date, min: 25, ts: Date.now() - d * 86400000 - i * 1800000, task: '自由专注' });
      total += 25;
    }
  }
  DB.pomo = { sessions: sessions, totalMin: total, toms: sessions.length };
}

function seedDemoProgress() {
  if (DB.__demo) return;
  DB.__demo = true;
  DB.tasks = {}; DB.answers = {}; DB.wrong = {}; DB.diary = {};
  var t = todayISO();
  PLAN.forEach(function (day, idx) {
    if (!day.tasks || !day.tasks.length) return;
    if (day.date > t) return;
    var ratio = day.date === t ? 0.6 : 0.72 + ((idx * 13) % 24) / 100;
    if (ratio > 1) ratio = 1;
    var n = Math.round(day.tasks.length * ratio);
    var map = {};
    for (var i = 0; i < n; i++) map[i] = true;
    DB.tasks[day.date] = map;
  });
  /* 按 reading 成组做题：前 58 个 reading 全部做完，其余未开始 → 阅读进度真实 */
  var readKeys = Object.keys(BYREAD).sort(function (a, b) {
    var pa = a.split('-'), pb = b.split('-');
    return (+pa[0] - +pb[0]) || (+pa[1] - +pb[1]);
  });
  readKeys.forEach(function (key, ri) {
    if (ri >= 58) return;
    (BYREAD[key] || []).forEach(function (q, qi) {
      var ok = ((ri * 13 + qi * 29) % 100) < 78;
      var opts = q.options ? Object.keys(q.options) : ['A'];
      DB.answers[q.id] = { ok: ok, ts: Date.now() - (58 - ri) * 30 * 3600000 - qi * 60000, chosen: ok ? q.answer : opts[0] };
      if (!ok) {
        DB.wrong[q.id] = {
          step: 0,
          first: Date.now() - 86400000 * ((ri + qi) % 20),
          due: ((ri + qi) % 7 === 0 ? t : addDaysTo(t, 1 + ((ri + qi) % 9))),
          cause: ['概念不清', '计算失误', '审题失误'][(ri + qi) % 3]
        };
      }
    });
  });
  QS.filter(function (q) { return q.book === 1 && q.reading === 18; }).forEach(function (q, idx) {
    delete DB.answers[q.id]; delete DB.wrong[q.id];
    if (idx < 3) {
      var ok = idx < 2;
      DB.answers[q.id] = { ok: ok, ts: Date.now() - (idx + 1) * 3600000, chosen: ok ? q.answer : (Object.keys(q.options)[0]) };
      if (!ok) DB.wrong[q.id] = { step: 1, first: Date.now() - 172800000, due: t, cause: '概念不清' };
    }
  });
  var notes = [
    '把数量 M2 的六个公式自己推了一遍，比看视频清楚。',
    '真题班开始刷题，组合方差计算还是会漏一项。',
    '今天状态一般，只看了两讲，但把错题重做了一遍。',
    '财报存货那章终于理清了 FIFO/LIFO 对报表的影响。',
    '早上效率最高，以后把难的内容放在早上。',
    '和 AI 把学习计划重排了一遍，周末集中刷题更适合我。'
  ];
  var moods = [4, 3, 2, 4, 5, 4], energy = [3, 3, 2, 4, 4, 3];
  for (var d = 6; d >= 1; d--) {
    var date = addDaysTo(t, -d);
    DB.diary[date] = { mood: moods[6 - d], energy: energy[6 - d], note: notes[6 - d], ts: Date.now() - d * 86400000 };
  }
  DB.diary[t] = { mood: 4, energy: 3, note: '今天把 M2 的公式推导自己写了一遍，比看视频清楚很多；明天先把 M3 的假设检验收尾，再刷 20 道题。', ts: Date.now() };
}
function viewMaterials() {
  var groups = {};
  MAT.forEach(function (m) { (groups[m.category] = groups[m.category] || []).push(m); });
  var html = '<div class="tip" style="margin-bottom:16px">📎 演示版资料索引。所有文件都是自拟示例占位 PDF，仅用于展示打开与页码跳转，不含任何原始资料。</div>';
  CAT_ORDER.forEach(function (cat) {
    var arr = groups[cat]; if (!arr) return;
    html += '<div class="card pad mat-group"><div class="h"><h2>' + esc(cat) + ' <span class="badge">' + arr.length + '</span></h2></div>';
    arr.sort(function (a, b) { return b.size_mb - a.size_mb; }).forEach(function (m) {
      var can = m.has_text === null || m.has_text === undefined ? '' : (m.has_text ? '<span class="badge ok">有文字层</span>' : '<span class="badge">扫描件</span>');
      html += '<div class="mat"><div class="mi">PDF</div><div class="mt"><div class="mn">' + esc(m.name) + '</div>' +
        '<div class="mm">' + (m.subject ? '<span class="badge pri">' + esc(m.subject) + '</span>' : '') +
        (m.pages ? '<span>' + m.pages + ' 页</span>' : '') + '<span>' + m.size_mb + ' MB</span>' + can + '</div></div>' +
        '<button class="btn ghost sm" data-act="open" data-path="网盘资料/' + esc(m.rel) + '" data-page="1">打开</button></div>';
    });
    html += '</div>';
  });
  return { title: '资料', sub: '网盘资料 ' + MAT.length + ' 个示例文件 · 只读索引', chips: '', html: html };
}

/* ---------------- 视图：设置 ---------------- */
function viewSettings() {
  var html = '<div class="card pad">' +
    '<div class="h"><h2>基本设置</h2></div>' +
    '<div class="field"><div class="fl"><b>考试日期</b><small>用于倒计时与每日 D-Day 显示</small></div><div class="fr"><input class="input" type="date" id="examDate" value="' + esc(examDate()) + '"></div></div>' +
    '<div class="field"><div class="fl"><b>主题</b><small>跟随系统 / 浅色 / 深色</small></div><div class="fr"><select class="input" id="themeSel">' +
      ['auto', 'light', 'dark'].map(function (v) { return '<option value="' + v + '"' + ((DB.settings.theme || 'auto') === v ? ' selected' : '') + '>' + ({ auto: '跟随系统', light: '浅色', dark: '深色' })[v] + '</option>'; }).join('') +
    '</select></div></div>' +
    '</div>' +
    '<div class="card pad" style="margin-top:16px"><div class="h"><h2>数据</h2></div>' +
    '<div class="field"><div class="fl"><b>导出进度</b><small>做题记录、错题本、任务打勾全部导出为 JSON，可换电脑导入</small></div><div class="fr"><button class="btn ghost" data-act="export">导出 JSON</button></div></div>' +
    '<div class="field"><div class="fl"><b>导入进度</b><small>选择之前导出的 JSON 覆盖当前进度</small></div><div class="fr"><button class="btn ghost" data-act="import">选择文件</button><input type="file" id="importFile" accept=".json" style="display:none"></div></div>' +
    '<div class="field"><div class="fl"><b>清空数据</b><small>删除本机所有做题与打卡记录（不可恢复）</small></div><div class="fr"><button class="btn ghost" data-act="reset" style="color:var(--bad)">清空</button></div></div>' +
    '<div class="field"><div class="fl"><b>本地存储</b><small>' + (storeOK ? '可用：进度自动保存在本机' : '不可用：请换 Chrome/Edge 打开，或检查隐私设置') + '</small></div><div class="fr"><span class="badge ' + (storeOK ? 'ok' : 'bad') + '">' + (storeOK ? '正常' : '异常') + '</span></div></div>' +
    '<div class="field"><div class="fl"><b>桌面版</b><small>' + (DESKTOP ? '独立窗口 · 托盘常驻 · 每天 10:00 / 21:30 推送提醒' : '当前是浏览器网页版；双击「CFA学习台桌面版」可用独立窗口') + '</small></div><div class="fr">' +
      '<span class="badge ' + (DESKTOP ? 'ok' : '') + '">' + (DESKTOP ? '已启用' : '未启用') + '</span>' +
      (DESKTOP ? '<button class="btn ghost" data-act="testNotify">测试通知</button>' : '') + '</div></div>' +
    (DESKTOP_INFO ? '<div class="field"><div class="fl"><b>进度文件</b><small>' + esc(DESKTOP_INFO.data_file || '') + '<br>备份目录：' + esc(DESKTOP_INFO.backup_dir || '') + '</small></div><div class="fr"><span class="badge ok">自动保存</span></div></div>' : '') +
    '</div>' +
    '<div class="card pad" style="margin-top:16px"><div class="h"><h2>关于</h2></div>' +
    '<div class="muted small" style="line-height:2">版本 ' + esc(D.meta.version) + (DESKTOP ? ' 桌面版' : ' 网页版') + ' · 数据生成于 ' + esc(D.meta.generated) + '<br>' +
    '教材：演示教材（占位）（' + D.meta.counts.pages + ' 页）· 教材题 ' + D.meta.counts.questions + ' 道 · reading ' + D.meta.counts.readings + ' 个<br>' +
    '所有数据只在本机读取，不联网、不上传、不需要 API key。<br>' +
    '源码与文档：tools/ 与 docs/ 目录；重跑数据用 tools/extract_all.py 等脚本。</div></div>';
  return { title: '设置', sub: '全部本地，无网络请求', chips: '', html: html };
}

/* ---------------- 路由 ---------------- */
var state = { view: 'today' };
var NAV = [
  { id: 'today', label: '今日' }, { id: 'bank', label: '题库' }, { id: 'wrong', label: '错题本' },
  { id: 'plan', label: '计划' }, { id: 'progress', label: '进度' }, { id: 'diary', label: '日记' }, { id: 'garden', label: '番茄园' }, { id: 'materials', label: '资料' }, { id: 'settings', label: '设置' }
];
var VIEWS = { today: viewToday, bank: viewBank, wrong: viewWrong, plan: viewPlan, progress: viewProgress, diary: viewDiary, garden: viewGarden, materials: viewMaterials, settings: viewSettings };

function renderNav() {
  var due = dueWrong().length;
  $('#nav').innerHTML = NAV.map(function (n) {
    var badge = n.id === 'wrong' && wrongCount() ? '<span class="nav-badge">' + due + '到期</span>' : '';
    return '<button class="nav-item' + (state.view === n.id ? ' on' : '') + '" data-act="nav" data-nav="' + n.id + '">' +
      ICON[n.id] + '<span class="nlbl">' + n.label + '</span>' + badge + '</button>';
  }).join('');
}
var lastView = null;
function render() {
  var sameView = lastView === state.view;
  var keepY = sameView ? (window.pageYOffset || document.documentElement.scrollTop || 0) : 0;
  applyTheme(); renderNav();
  var v = state.view === 'quiz' ? viewQuiz() : (VIEWS[state.view] || viewToday)();
  $('#vTitle').textContent = v.title || '';
  $('#vSub').textContent = v.sub || '';
  $('#vChips').innerHTML = v.chips || '';
  $('#view').innerHTML = v.html;
  $('#dday').textContent = 'D-' + Math.max(0, diffDays(examDate()));
  if (v.after) { try { v.after(); } catch (e) { console.error(e); } }
  try { if (location.hash.slice(1) !== state.view) history.replaceState(null, '', '#' + state.view); } catch (e) { }
  lastView = state.view;
  if (sameView) {
    /* 同一页面内的更新：保持当前滚动位置，不跳回顶部 */
    window.scrollTo(0, keepY);
    requestAnimationFrame(function () { window.scrollTo(0, keepY); });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
}

/* ---------------- 交互 ---------------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]');
  if (!el) return;
  var act = el.dataset.act;

  if (act === 'planDay') { state.modalDay = el.dataset.date; showPlanDay(el.dataset.date); return; }
  if (act === 'diaryMood') { ensureDiaryDraft().mood = +el.dataset.mood; render(); return; }
  if (act === 'diaryEnergy') { ensureDiaryDraft().energy = +el.dataset.energy; render(); return; }
  if (act === 'diarySave') {
    var dd = ensureDiaryDraft(); dd.saved = true; diarySave(dd); render(); return;
  }
  if (act === 'nav') { closeModal(); state.modalDay = null; state.view = el.dataset.nav; render(); return; }
  if (act === 'pomoStart') { pomoStart(); return; }
  if (act === 'pomoPause') { pomoPause(); return; }
  if (act === 'pomoReset') { pomoReset(); return; }
  if (act === 'pomoFinish') { pomoFinish(); return; }
  if (act === 'pomoSkipBreak') { pomoSkipBreak(); return; }
  if (act === 'closeModal') { closeModal(); return; }
  if (act === 'theme') {
    var order = ['auto', 'light', 'dark'], i = order.indexOf(DB.settings.theme || 'auto');
    DB.settings.theme = order[(i + 1) % 3]; save(); applyTheme(); toast('主题：' + ({ auto: '跟随系统', light: '浅色', dark: '深色' })[DB.settings.theme]); return;
  }
  if (act === 'testNotify') {
    var api = desktopApi();
    if (!api) { toast('测试通知只在桌面版可用'); return; }
    api.test_notify().then(function (ok) { toast(ok ? '已发送测试通知' : '通知失败，看 data\\desktop.log'); },
      function () { toast('通知失败'); });
    return;
  }
  if (act === 'task') {
    var date = el.dataset.date, idx = +el.dataset.i;
    if (!DB.tasks[date]) DB.tasks[date] = {};
    DB.tasks[date][idx] = !DB.tasks[date][idx];
    save(); render();
    if (state.modalDay) showPlanDay(state.modalDay);
    return;
  }
  if (act === 'open') {
    var page = el.dataset.page ? parseInt(el.dataset.page, 10) : 0;
    var url = fileUrl(el.dataset.path, page);
    if (DESKTOP && desktopApi() && desktopApi().open_external) {
      try {
        desktopApi().open_external(url).then(function (ok) {
          if (!ok) toast('打开失败：文件可能不存在，或没有可用的 PDF 阅读器');
        }).catch(function () { toast('打开失败，请检查 PDF 阅读器'); });
        return;
      } catch (e) { }
    }
    window.open(url, '_blank'); return;
  }
  if (act === 'kc') {
    var key = el.dataset.book + '-' + el.dataset.reading;
    var txt = KC[key] || '';
    var o = OUTMAP[key] || {};
    var kk = el.dataset.book + '-' + el.dataset.reading;
    var zhInfo = ((D.readingZh || {})[kk] || {});
    var zhText = ((D.kcZh || {})[kk] || '');
    var body = '<div class="muted small" style="margin-bottom:10px">' + esc(zhInfo.subject_cn || '') + ' · Book' + el.dataset.book + ' R' + el.dataset.reading + ' · ' + esc(zhInfo.title_zh || '') + ' · PDF p' + (o.page_start || '?') + '–' + (o.page_end || '?') + '</div>';
    if (zhText) body += '<h4 style="margin:6px 0">中文对照</h4><div class="kc">' + esc(zhText) + '</div>';
    body += '<h4 style="margin:14px 0 6px">English · KEY CONCEPTS</h4>';
    body += (txt ? '<div class="kc">' + esc(txt) + '</div>' : '<div class="empty">这个 reading 没有独立的 KEY CONCEPTS。</div>');
    if (!zhText) body += '<div class="tip" style="margin-top:10px">中文翻译尚未生成。接入 DeepSeek API key 后可批量翻译 93 份摘要（一次性），之后这里永久显示中英对照。</div>';
    modal('R' + el.dataset.reading + ' · ' + (zhInfo.title_zh || o.title || '') + ' · 章节摘要',
      body +
      '<div style="display:flex;gap:8px;margin-top:14px">' +
      '<button class="btn" data-act="open" data-path="教材/Book' + el.dataset.book + '.pdf" data-page="' + (o.page_start || 1) + '">打开原文 p' + (o.page_start || 1) + '</button>' +
      '<button class="btn ghost" data-act="startReading" data-key="' + key + '">做这个 reading 的题</button></div>');
    return;
  }
  if (act === 'pickReading') { bankState.pick = el.dataset.key; state.view = 'bank'; render(); return; }
  if (act === 'startReading' || act === 'startReadingUndone') {
    var k = el.dataset.key || bankState.pick;
    if (!k) return;
    var list = (BYREAD[k] || []).slice();
    if (act === 'startReadingUndone') list = list.filter(function (q) { return !DB.answers[q.id]; });
    startQuiz(list, (OUTMAP[k] || {}).title || '练习', 'practice'); return;
  }
  if (act === 'random10') { startQuiz(shuffle(QS.slice()).slice(0, 10), '随机 10 题', 'practice'); return; }
  if (act === 'randomWrong' || act === 'review') {
    var dueList = dueWrong();
    if (el.dataset && el.dataset.id) dueList = [QMAP[el.dataset.id]].filter(Boolean);
    startQuiz(dueList, '错题复习 ' + dueList.length + ' 题', 'review'); return;
  }
  if (act === 'answer') {
    if (!quiz) return;
    var letter = el.dataset.opt, q = quiz.list[quiz.i];
    if (quiz.marks[quiz.i] != null) return;
    var ok = letter === q.answer;
    quiz.marks[quiz.i] = ok;
    DB.answers[q.id] = { ok: ok, ts: Date.now(), chosen: letter };
    if (!ok) gradeWrong(q.id);
    else if (DB.wrong[q.id]) gradeReview(q.id, true);
    save(); render(); return;
  }
  if (act === 'nextQ') {
    if (!quiz) return;
    quiz.i++;
    if (quiz.i >= quiz.list.length) { /* summary */ }
    render(); return;
  }
  if (act === 'quitQuiz') { quiz = null; state.view = 'bank'; render(); return; }
  if (act === 'delWrong') { delete DB.wrong[el.dataset.id]; save(); render(); return; }
  if (act === 'copypath') {
    var p = el.dataset.text || '网盘资料';
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(p).then(function () { toast('已复制路径'); }, function () { toast(p); });
    else toast(p);
    return;
  }
  if (act === 'export') {
    var blob = new Blob([JSON.stringify(DB, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cfa-l1-progress-' + todayISO().replace(/-/g, '') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    toast('已导出'); return;
  }
  if (act === 'import') { $('#importFile').click(); return; }
  if (act === 'reset') {
    if (confirm('确定清空所有做题与打卡记录？此操作不可恢复。')) { DB = defaultDB(); save(); toast('已清空'); state.view = 'today'; render(); }
    return;
  }
});

document.addEventListener('change', function (e) {
  if (e.target.id === 'examDate' && e.target.value) { DB.settings.exam = e.target.value; save(); render(); toast('考试日期已更新'); }
  if (e.target.id === 'themeSel') { DB.settings.theme = e.target.value; save(); applyTheme(); }
  if (e.target.id === 'pomoTask') { POMO.task = e.target.value; }
  if (e.target.id === 'importFile') {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var obj = JSON.parse(rd.result);
        if (!obj || !obj.answers) throw new Error('格式不对');
        DB = obj; if (!DB.settings) DB.settings = { theme: 'auto' }; if (!DB.wrong) DB.wrong = {}; if (!DB.tasks) DB.tasks = {}; if (!DB.diary) DB.diary = {}; ensurePomo();
        save(); render(); toast('导入成功');
      } catch (err) { toast('导入失败：不是本应用导出的文件'); }
    };
    rd.readAsText(f); e.target.value = '';
  }
  if (e.target.dataset && e.target.dataset.act === 'cause') {
    var id = e.target.dataset.id;
    if (DB.wrong[id]) { DB.wrong[id].cause = e.target.value; save(); toast('已标记归因'); }
  }
});

document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'diaryNote') { ensureDiaryDraft().note = e.target.value; }
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { closeModal(); return; }
  if (state.view !== 'quiz' || !quiz) return;
  var q = quiz.list[quiz.i]; if (!q) return;
  if (quiz.marks[quiz.i] == null) {
    var k = e.key.toUpperCase();
    if (['A', 'B', 'C'].indexOf(k) >= 0 && q.options[k]) {
      var btns = document.querySelectorAll('.opt'); var idx = ['A', 'B', 'C'].indexOf(k);
      if (btns[idx]) btns[idx].click();
    }
  } else if (e.key === 'Enter') {
    var nb = document.querySelector('[data-act="nextQ"]'); if (nb) nb.click();
  }
});

$('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });

/* ---------------- 桌面版（pywebview）桥接 ---------------- */
var DESKTOP = false, DESKTOP_INFO = null, saveTimer = null;
function desktopApi() { return (window.pywebview && window.pywebview.api) ? window.pywebview.api : null; }
function adoptDB(obj) {
  if (!obj || typeof obj !== 'object' || !obj.answers) return false;
  DB = obj;
  if (!DB.wrong) DB.wrong = {};
  if (!DB.tasks) DB.tasks = {};
  if (!DB.settings) DB.settings = { theme: 'auto' };
  if (!DB.diary) DB.diary = {};
  ensurePomo();
  storeOK = true;
  return true;
}
function bootDesktop() {
  if (DESKTOP) return;
  var api = desktopApi();
  if (!api) return;
  DESKTOP = true;
  try {
    api.app_info().then(function (info) { DESKTOP_INFO = info; render(); }, function () { });
    api.load_db().then(function (raw) {
      if (raw) {
        try { if (adoptDB(JSON.parse(raw))) render(); } catch (e) { }
      } else {
        save();   // 首次进桌面版：把浏览器里的旧进度迁移成 data/progress.json
      }
      render();
    }, function () { });
  } catch (e) { }
  render();
}
function tryDesktop(n) {
  if (desktopApi()) { bootDesktop(); return; }
  if ((n || 0) < 40) setTimeout(function () { tryDesktop((n || 0) + 1); }, 150);
}
window.addEventListener('pywebviewready', function () { if (!DESKTOP) bootDesktop(); });
tryDesktop(0);
window.addEventListener('beforeunload', function () {
  if (!DESKTOP) return;
  try { desktopApi().save_db(JSON.stringify(DB)); } catch (e) { }
});

/* ============================================================
   番茄园 · 新版插画场景（软渐变 storybook 风）
   目标：精细、清新、可爱，纯 SVG + CSS 变量，深色主题自动适配
   ============================================================ */
var GS_UID = 0;

function gsV(name) { return 'var(--gs-' + name + ')'; }

function gsLeaf(x, y, rot, sc, tone) {
  var d = ['leafD', 'leafD2', 'leafD3'][(tone || 0) % 3];
  var m = ['leafM', 'leafM2', 'leafM3'][(tone || 0) % 3];
  var l = ['leafL', 'leafL2', 'leafL3'][(tone || 0) % 3];
  var g = '<g class="gs-leaf" transform="translate(' + x + ',' + y + ') rotate(' + rot + ') scale(' + (sc || 1) + ')">';
  g += '<path d="M0,0 C2,-10 1,-24 0,-34" style="stroke:' + gsV('stem') + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
  var leaflets = [[-4, -7, -56, .95], [4, -11, -124, 1.05], [-4, -18, -60, .9], [4, -22, -120, 1.0], [-3, -29, -54, .78], [3, -32, -118, .82]];
  for (var i = 0; i < leaflets.length; i++) {
    var p = leaflets[i];
    g += '<g transform="translate(' + p[0] + ',' + p[1] + ') rotate(' + p[2] + ') scale(' + p[3] + ')">' +
      '<path d="M0,0 C10,-7 25,-6 34,0 C25,7 10,8 0,0 Z" style="fill:' + gsV(i % 2 ? m : l) + '"/>' +
      '<path d="M0,0 C11,-2 24,-2 31,0" style="fill:none;stroke:' + gsV(d) + ';opacity:.25" stroke-width="1.2"/>' +
      '<path d="M4,-1 C12,-4 22,-4 29,-1" style="fill:none;stroke:#fff;opacity:.2" stroke-width="1.4"/>' +
      '</g>';
  }
  g += '</g>';
  return g;
}

function gsTomato(x, y, r, kind) {
  var id = 'gst' + (++GS_UID);
  var s = '<g class="gs-fruit">';
  s += '<ellipse cx="' + x + '" cy="' + (y + r * .95) + '" rx="' + (r * .85) + '" ry="' + (r * .28) + '" fill="#1c2a22" opacity=".13"/>';
  s += '<radialGradient id="' + id + '" cx="34%" cy="26%" r="78%">' +
    '<stop offset="0" style="stop-color:' + (kind === 'green' ? gsV('greentomatoL') : gsV('tomatoL')) + '"/>' +
    '<stop offset=".55" style="stop-color:' + (kind === 'green' ? gsV('greentomatoM') : gsV('tomatoM')) + '"/>' +
    '<stop offset="1" style="stop-color:' + (kind === 'green' ? gsV('greentomatoD') : gsV('tomatoD')) + '"/></radialGradient>';
  s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + id + ')"/>';
  s += '<ellipse cx="' + (x - r * .34) + '" cy="' + (y - r * .38) + '" rx="' + (r * .3) + '" ry="' + (r * .18) + '" fill="#fff" opacity=".55" transform="rotate(-28 ' + (x - r * .34) + ' ' + (y - r * .38) + ')"/>';
  s += '<g transform="translate(' + x + ',' + (y - r * .92) + ')">';
  for (var i = 0; i < 5; i++) {
    s += '<path d="M0,0 C-4,-6 -9,-8 -12,-5 C-9,-2 -4,-1 0,0 Z" style="fill:' + (i % 2 ? gsV('leafD') : gsV('leafM')) + '" transform="rotate(' + (i * 72) + ')"/>';
  }
  s += '<path d="M0,0 C1,-5 2,-8 3,-11" style="stroke:' + gsV('stem') + '" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
  return s + '</g>';
}

function gsFlower(x, y, sc, palette) {
  var cols = palette || ['--gs-flower', '--gs-flower2', '--gs-flower3', '--gs-flower', '--gs-flower4'];
  var s = '<g class="gs-flower" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">';
  s += '<path d="M0,2 C1,8 0,13 -1,18" style="stroke:' + gsV('stem') + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
  for (var i = 0; i < 5; i++) {
    s += '<ellipse cx="0" cy="-9" rx="5.4" ry="8" style="fill:' + gsV(cols[i].replace('--gs-', '')) + '" transform="rotate(' + (i * 72) + ')"/>';
  }
  s += '<circle r="4.2" style="fill:' + gsV('flowerC') + '"/><circle cx="-1" cy="-1" r="1.4" fill="#f59e0b" opacity=".7"/>';
  return s + '</g>';
}

function gsGrass(x, y, sc) {
  return '<g class="gs-grass" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">' +
    '<path d="M-7,0 C-9,-9 -11,-15 -15,-21" style="stroke:' + gsV('meadow2') + '" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
    '<path d="M0,0 C0,-11 1,-19 2,-27" style="stroke:' + gsV('meadow3') + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M6,0 C8,-8 11,-14 15,-19" style="stroke:' + gsV('meadow4') + '" stroke-width="2.1" fill="none" stroke-linecap="round"/>' +
    '</g>';
}

function gsCloud(x, y, sc, cls) {
  return '<g class="gs-cloud ' + (cls || '') + '" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">' +
    '<path d="M0,18 C-14,18 -20,8 -12,1 C-14,-8 -4,-15 5,-11 C9,-20 24,-20 28,-10 C40,-12 46,0 38,9 C44,16 36,20 26,20 Z" style="fill:' + gsV('cloud') + '"/>' +
    '<path d="M-10,12 C-2,6 12,5 24,9 C18,16 4,18 -10,12 Z" style="fill:' + gsV('cloudShade') + ';opacity:.55"/>' +
    '</g>';
}

function gsBird(x, y, sc, rot) {
  return '<g class="gs-bird" transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + (sc || 1) + ')">' +
    '<path d="M0,0 C5,-6 10,-6 14,0 C10,-3 5,-3 0,0 C-5,-6 -10,-6 -14,0 C-10,-3 -5,-3 0,0 Z" style="fill:' + gsV('bird') + ';opacity:.75"/>' +
    '</g>';
}

function gsSun(x, y) {
  var id = 'gsg' + (++GS_UID);
  var s = '<g class="gs-sun" transform="translate(' + x + ',' + y + ')">';
  s += '<radialGradient id="' + id + '"><stop offset="0" style="stop-color:' + gsV('sunGlow') + ';stop-opacity:.42"/><stop offset="1" style="stop-color:' + gsV('sunGlow') + ';stop-opacity:0"/></radialGradient>';
  s += '<circle r="76" fill="url(#' + id + ')"/>';
  s += '<g class="gs-rays">';
  for (var i = 0; i < 12; i++) {
    s += '<path d="M0,-62 L0,-76" style="stroke:' + gsV('sunRay') + ';stroke-width:4;stroke-linecap:round;opacity:' + (i % 2 ? .45 : .7) + '" transform="rotate(' + (i * 30) + ')"/>';
  }
  s += '</g>';
  s += '<circle r="36" style="fill:' + gsV('sun') + '"/>';
  s += '<circle cy="-7" r="27" style="fill:' + gsV('sunLight') + ';opacity:.8"/>';
  s += '<circle r="36" style="fill:none;stroke:' + gsV('sunLight') + ';stroke-width:2;opacity:.5"/>';
  s += '<circle cx="-11" cy="-11" r="9" style="fill:#fff;opacity:.28"/>';
  return s + '</g>';
}

function gsMoon(x, y) {
  var id = 'gsm' + (++GS_UID);
  var s = '<g class="gs-moon" transform="translate(' + x + ',' + y + ')">';
  s += '<radialGradient id="' + id + '"><stop offset="0" style="stop-color:' + gsV('moonGlow') + ';stop-opacity:.5"/><stop offset="1" style="stop-color:' + gsV('moonGlow') + ';stop-opacity:0"/></radialGradient>';
  s += '<circle r="80" fill="url(#' + id + ')"/>';
  s += '<circle r="30" style="fill:' + gsV('moon') + '"/>';
  s += '<circle cx="10" cy="-6" r="27" style="fill:' + gsV('sky1') + '"/>';
  s += '<circle cx="-8" cy="6" r="4" style="fill:' + gsV('moon') + ';opacity:.25"/>';
  s += '<circle cx="-16" cy="-8" r="2.5" style="fill:' + gsV('moon') + ';opacity:.2"/>';
  return s + '</g>';
}

function gsHills() {
  var s = '';
  s += '<path d="M0,356 C90,296 170,286 258,318 C340,348 402,288 492,300 C584,312 650,276 800,318 L800,520 L0,520 Z" style="fill:' + gsV('hill1') + '"/>';
  s += '<path d="M0,392 C120,336 220,332 330,368 C440,404 520,340 630,352 C712,360 762,346 800,356 L800,520 L0,520 Z" style="fill:' + gsV('hill2') + '"/>';
  s += '<path d="M120,368 C160,336 210,332 246,352 C222,360 200,364 180,372 Z" style="fill:' + gsV('hillSnow') + ';opacity:.5"/>';
  s += '<path d="M0,424 C150,380 300,398 440,414 C580,430 700,392 800,402 L800,520 L0,520 Z" style="fill:' + gsV('hill3') + '"/>';
  return s;
}

function gsMeadow() {
  var s = '';
  s += '<path d="M0,448 C160,424 300,442 430,452 C570,462 690,438 800,446 L800,520 L0,520 Z" style="fill:' + gsV('meadow') + '"/>';
  s += '<path d="M0,474 C170,458 320,474 470,482 C610,490 710,470 800,478 L800,520 L0,520 Z" style="fill:' + gsV('meadow2') + ';opacity:.85"/>';
  s += '<path d="M40,496 C160,486 300,498 430,502 C560,506 690,494 790,500 L790,520 L40,520 Z" style="fill:' + gsV('meadow3') + ';opacity:.55"/>';
  return s;
}

function gsPath() {
  return '<path d="M470,520 C452,492 486,470 470,452 C456,436 470,424 464,412" style="fill:none;stroke:' + gsV('path') + ';stroke-width:34;stroke-linecap:round;opacity:.85"/>' +
    '<path d="M470,520 C452,492 486,470 470,452 C456,436 470,424 464,412" style="fill:none;stroke:' + gsV('pathEdge') + ';stroke-width:34;stroke-linecap:round;opacity:.18;stroke-dasharray:6 16"/>';
}

function gsFence(x, y, n) {
  var s = '<g class="gs-fence">';
  var i, px;
  s += '<rect x="' + x + '" y="' + (y + 4) + '" width="' + (n * 26) + '" height="5" rx="2.5" style="fill:' + gsV('wood2') + ';opacity:.9"/>';
  s += '<rect x="' + x + '" y="' + (y + 26) + '" width="' + (n * 26) + '" height="5" rx="2.5" style="fill:' + gsV('wood2') + ';opacity:.9"/>';
  for (i = 0; i < n; i++) {
    px = x + i * 26 + 8;
    s += '<path d="M' + px + ',' + (y + 46) + ' L' + px + ',' + (y + 6) + ' L' + (px + 4) + ',' + y + ' L' + (px + 8) + ',' + (y + 6) + ' L' + (px + 8) + ',' + (y + 46) + ' Z" style="fill:' + gsV('wood') + '"/>';
    s += '<path d="M' + (px + 6) + ',' + (y + 44) + ' L' + (px + 6) + ',' + (y + 10) + '" style="stroke:' + gsV('wood3') + ';opacity:.35" stroke-width="1.4"/>';
  }
  return s + '</g>';
}

function gsBed() {
  var s = '<g class="gs-bed">';
  s += '<ellipse cx="428" cy="500" rx="212" ry="20" fill="#1c2a22" opacity=".16"/>';
  s += '<path d="M258,424 L598,424 L624,500 L230,500 Z" style="fill:' + gsV('bedOuter') + '"/>';
  s += '<path d="M268,432 L588,432 L608,491 L248,491 Z" style="fill:' + gsV('soil') + '"/>';
  s += '<path d="M268,432 L588,432 L590,441 L266,441 Z" style="fill:' + gsV('soilDark') + ';opacity:.6"/>';
  /* 木箱前台与立柱 */
  s += '<path d="M230,500 L624,500 L624,514 L230,514 Z" style="fill:' + gsV('wood3') + '"/>';
  s += '<path d="M230,500 L624,500 L622,505 L232,505 Z" style="fill:' + gsV('wood') + ';opacity:.55"/>';
  s += '<rect x="248" y="418" width="16" height="96" rx="5" style="fill:' + gsV('wood2') + '"/>';
  s += '<rect x="592" y="418" width="16" height="96" rx="5" style="fill:' + gsV('wood2') + '"/>';
  s += '<rect x="249" y="418" width="5" height="96" style="fill:' + gsV('wood') + ';opacity:.5"/>';
  s += '<rect x="593" y="418" width="5" height="96" style="fill:' + gsV('wood') + ';opacity:.5"/>';
  /* 板缝 */
  s += '<path d="M256,446 L600,446" style="stroke:' + gsV('bedLine') + ';opacity:.45" stroke-width="2"/>';
  s += '<path d="M252,470 L604,470" style="stroke:' + gsV('bedLine') + ';opacity:.4" stroke-width="2"/>';
  s += '<path d="M248,492 L608,492" style="stroke:' + gsV('bedLine') + ';opacity:.35" stroke-width="2"/>';
  /* 钉帽 */
  var nails = [[256, 430], [596, 430], [246, 452], [606, 452], [240, 486], [614, 486]];
  for (var i = 0; i < nails.length; i++) s += '<circle cx="' + nails[i][0] + '" cy="' + nails[i][1] + '" r="2.4" style="fill:' + gsV('nail') + ';opacity:.85"/>';
  /* 土壤颗粒 */
  var seed = 0, j, sx, sy;
  for (j = 0; j < 60; j++) {
    seed = (seed * 37 + 101) % 997;
    sx = 264 + (seed % 330);
    seed = (seed * 53 + 61) % 991;
    sy = 442 + (seed % 44);
    s += '<ellipse cx="' + sx + '" cy="' + sy + '" rx="' + (1.1 + (j % 3) * .5) + '" ry="' + (.9 + (j % 2) * .4) + '" style="fill:' + gsV('soilDot') + ';opacity:' + (.22 + (j % 4) * .1) + '"/>';
  }
  /* 垄沟 */
  for (var r2 = 0; r2 < 3; r2++) {
    s += '<path d="M276,' + (456 + r2 * 14) + ' C360,' + (452 + r2 * 14) + ' 500,' + (460 + r2 * 14) + ' 588,' + (456 + r2 * 14) + '" style="fill:none;stroke:' + gsV('soilDark') + ';stroke-width:2.4;opacity:.3"/>';
  }
  /* 石子 */
  s += '<ellipse cx="316" cy="478" rx="8" ry="4.4" style="fill:' + gsV('stone') + '"/><ellipse cx="313" cy="476" rx="3.6" ry="1.8" fill="#fff" opacity=".35"/>';
  s += '<ellipse cx="556" cy="486" rx="6.5" ry="3.6" style="fill:' + gsV('stone') + ';opacity:.9"/>';
  s += '<ellipse cx="520" cy="470" rx="5" ry="2.8" style="fill:' + gsV('stone') + ';opacity:.7"/>';
  return s + '</g>';
}

function gsStake(x, topY, baseY) {
  var s = '<g class="gs-stake">';
  s += '<rect x="' + (x - 3.5) + '" y="' + topY + '" width="7" height="' + (baseY - topY) + '" rx="3.5" style="fill:' + gsV('wood') + '"/>';
  s += '<rect x="' + (x - 1.4) + '" y="' + (topY + 6) + '" width="2.4" height="' + (baseY - topY - 14) + '" rx="1.2" style="fill:' + gsV('wood3') + ';opacity:.5"/>';
  s += '<path d="M' + (x - 6) + ',' + topY + ' L' + x + ',' + (topY - 7) + ' L' + (x + 6) + ',' + topY + ' Z" style="fill:' + gsV('wood2') + '"/>';
  return s + '</g>';
}

function gsSign(x, y) {
  var s = '<g class="gs-sign">';
  s += '<rect x="' + (x - 2.6) + '" y="' + y + '" width="5.2" height="66" rx="2.6" style="fill:' + gsV('wood2') + '"/>';
  s += '<path d="M' + (x - 52) + ',' + (y - 30) + ' L' + (x + 52) + ',' + (y - 30) + ' L' + (x + 44) + ',' + (y + 2) + ' L' + (x - 44) + ',' + (y + 2) + ' Z" style="fill:' + gsV('sign') + ';stroke:' + gsV('signEdge') + ';stroke-width:2"/>';
  s += '<path d="M' + (x - 46) + ',' + (y - 22) + ' L' + (x + 46) + ',' + (y - 22) + '" style="stroke:' + gsV('signEdge') + ';opacity:.35" stroke-width="1.4"/>';
  s += '<text x="' + x + '" y="' + (y - 9) + '" text-anchor="middle" style="font:700 15px -apple-system,\'Microsoft YaHei\',sans-serif;fill:' + gsV('signText') + '">番茄园</text>';
  s += '<circle cx="' + (x - 40) + '" cy="' + (y - 24) + '" r="2" style="fill:' + gsV('nail') + '"/>';
  s += '<circle cx="' + (x + 40) + '" cy="' + (y - 24) + '" r="2" style="fill:' + gsV('nail') + '"/>';
  return s + '</g>';
}

function gsCan(x, y, sc) {
  var s = '<g class="gs-can" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">';
  s += '<ellipse cx="0" cy="26" rx="24" ry="5" fill="#1c2a22" opacity=".14"/>';
  s += '<path d="M-18,24 L-14,-4 C-14,-10 14,-10 14,-4 L18,24 Z" style="fill:' + gsV('can') + '"/>';
  s += '<path d="M-18,24 L-14,-4 C-14,-8 -2,-9 0,-9 L0,24 Z" style="fill:' + gsV('canLight') + ';opacity:.5"/>';
  s += '<path d="M-16,-6 C-34,-14 -40,-26 -40,-38" style="fill:none;stroke:' + gsV('can') + ';stroke-width:7;stroke-linecap:round"/>';
  s += '<path d="M-40,-38 L-52,-44 L-42,-30 Z" style="fill:' + gsV('canDark') + '"/>';
  s += '<path d="M14,-2 C30,2 30,20 14,22" style="fill:none;stroke:' + gsV('canDark') + ';stroke-width:5;stroke-linecap:round"/>';
  s += '<path d="M-14,-2 L14,-2" style="stroke:' + gsV('canDark') + ';stroke-width:2;opacity:.5"/>';
  s += '<circle cx="0" cy="-8" r="2.4" style="fill:' + gsV('canDark') + '"/>';
  return s + '</g>';
}

function gsMushroom(x, y, sc) {
  return '<g class="gs-mushroom" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">' +
    '<path d="M-3,0 C-3,-6 -2,-9 0,-11 C2,-9 3,-6 3,0 Z" style="fill:#f6ead8"/>' +
    '<path d="M-11,-9 C-11,-18 11,-18 11,-9 C6,-6 -6,-6 -11,-9 Z" style="fill:' + gsV('mushroom') + '"/>' +
    '<circle cx="-4" cy="-12" r="1.6" fill="#fff" opacity=".75"/><circle cx="3" cy="-13" r="1.2" fill="#fff" opacity=".7"/>' +
    '</g>';
}

function gsButterfly(x, y, sc, cls) {
  var s = '<g class="gs-bfly ' + (cls || '') + '" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">';
  s += '<path d="M0,0 C-14,-14 -26,-6 -22,4 C-18,12 -6,10 0,2 Z" style="fill:' + gsV('bfly') + '"/>';
  s += '<path d="M0,0 C14,-14 26,-6 22,4 C18,12 6,10 0,2 Z" style="fill:' + gsV('bfly2') + '"/>';
  s += '<path d="M0,1 C-9,6 -12,14 -7,18 C-2,16 0,8 0,3 Z" style="fill:' + gsV('bfly') + ';opacity:.85"/>';
  s += '<path d="M0,1 C9,6 12,14 7,18 C2,16 0,8 0,3 Z" style="fill:' + gsV('bfly2') + ';opacity:.85"/>';
  s += '<ellipse cx="0" cy="3" rx="2" ry="7" style="fill:' + gsV('bflyBody') + '"/>';
  s += '<path d="M-1,-3 C-4,-8 -8,-9 -10,-8" style="fill:none;stroke:' + gsV('bflyBody') + ';stroke-width:1.1" stroke-linecap="round"/>';
  s += '<path d="M1,-3 C4,-8 8,-9 10,-8" style="fill:none;stroke:' + gsV('bflyBody') + ';stroke-width:1.1" stroke-linecap="round"/>';
  s += '</g>';
  return s;
}

function gsBee(x, y, sc) {
  return '<g class="gs-bee" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">' +
    '<ellipse cx="0" cy="0" rx="7" ry="5.4" style="fill:' + gsV('bee') + '"/>' +
    '<path d="M-3,-4 L-3,4 M0,-5 L0,5" style="stroke:#3b2f1a;stroke-width:2;opacity:.75"/>' +
    '<ellipse cx="-6" cy="2" rx="2.2" ry="1.5" style="fill:#3b2f1a;opacity:.85"/>' +
    '<ellipse cx="-2" cy="-7" rx="6" ry="3.4" style="fill:#fff;opacity:.55" transform="rotate(-24 -2 -7)"/>' +
    '<path d="M4,-5 C8,-10 12,-10 14,-7" style="fill:none;stroke:#3b2f1a;stroke-width:1.4;opacity:.6" stroke-linecap="round"/>' +
    '</g>';
}

function gsPollen() {
  var s = '<g class="gs-pollen">';
  var pts = [[120, 300, 2.2, 0], [210, 250, 1.6, -3], [320, 210, 2.4, -6], [560, 240, 1.8, -2], [660, 300, 2, -8], [720, 200, 1.4, -4], [400, 160, 1.6, -5], [90, 200, 1.4, -7]];
  for (var i = 0; i < pts.length; i++) {
    s += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + pts[i][2] + '" style="fill:' + gsV('pollen') + ';animation-delay:' + pts[i][3] + 's"/>';
  }
  return s + '</g>';
}

function gsGardenPlant(n, st) {
  var stage = 0;
  if (n >= 20) stage = 5; else if (n >= 11) stage = 4; else if (n >= 6) stage = 3; else if (n >= 3) stage = 2; else if (n >= 1) stage = 1;
  var bx = 402, by = 468;
  var h = [34, 104, 176, 242, 296, 322][stage];
  var k = h / 222;
  var topY = by - h;
  var s = '<g class="gs-plant">';

  s += '<ellipse cx="' + bx + '" cy="' + (by + 3) + '" rx="' + (60 + h * .2) + '" ry="12" fill="#1c2a22" opacity=".18"/>';

  /* 支架 + 绑绳 */
  if (stage >= 2) {
    s += gsStake(bx + 86, by - h * 1.18, by - 6);
    s += '<path d="M' + (bx + 6) + ',' + (topY + 26) + ' C' + (bx + 34) + ',' + (topY + 20) + ' ' + (bx + 50) + ',' + (topY + 22) + ' ' + (bx + 86) + ',' + (topY + 18) + '" style="fill:none;stroke:' + gsV('twine') + ';stroke-width:1.8;opacity:.85"/>';
    s += '<path d="M' + (bx - 2) + ',' + (by - h * .46) + ' C' + (bx + 28) + ',' + (by - h * .48) + ' ' + (bx + 44) + ',' + (by - h * .44) + ' ' + (bx + 86) + ',' + (by - h * .46) + '" style="fill:none;stroke:' + gsV('twine') + ';stroke-width:1.8;opacity:.75"/>';
  }

  /* 主茎 */
  s += '<path d="M' + bx + ',' + by + ' C' + (bx - 10) + ',' + (by - h * .34) + ' ' + (bx + 12) + ',' + (by - h * .68) + ' ' + (bx + 2) + ',' + topY + '" style="fill:none;stroke:' + gsV('stemD') + ';stroke-width:12;stroke-linecap:round"/>';
  s += '<path d="M' + bx + ',' + by + ' C' + (bx - 10) + ',' + (by - h * .34) + ' ' + (bx + 12) + ',' + (by - h * .68) + ' ' + (bx + 2) + ',' + topY + '" style="fill:none;stroke:' + gsV('stem') + ';stroke-width:7;stroke-linecap:round"/>';
  s += '<path d="M' + (bx - 3) + ',' + (by - 12) + ' C' + (bx - 12) + ',' + (by - h * .36) + ' ' + (bx + 7) + ',' + (by - h * .72) + ' ' + (bx) + ',' + (topY + 18) + '" style="fill:none;stroke:' + gsV('stemL') + ';stroke-width:2.2;opacity:.5;stroke-linecap:round"/>';

  /* 枝条 */
  var branches = [];
  if (stage >= 2) {
    branches = [
      [by - h * .28, -1, 118 * k, 40 * k, 1.5],
      [by - h * .5, 1, 112 * k, 36 * k, 1.45],
      [by - h * .7, -1, 92 * k, 30 * k, 1.32],
      [by - h * .86, 1, 66 * k, 22 * k, 1.1]
    ];
  }
  var fruitsRipe = [], fruitsGreen = [];
  for (var i = 0; i < branches.length; i++) {
    var b = branches[i], yy = b[0], dir = b[1], len = b[2], rise = b[3], sc = b[4];
    var ex = bx + dir * len, ey = yy - rise;
    s += '<path d="M' + bx + ',' + yy + ' Q' + (bx + dir * len * .55) + ',' + (yy - rise * 1.15) + ' ' + ex + ',' + ey + '" style="fill:none;stroke:' + gsV('stemD') + ';stroke-width:5.5;stroke-linecap:round"/>';
    s += '<path d="M' + bx + ',' + yy + ' Q' + (bx + dir * len * .55) + ',' + (yy - rise * 1.15) + ' ' + ex + ',' + ey + '" style="fill:none;stroke:' + gsV('stem') + ';stroke-width:3.4;stroke-linecap:round"/>';
    s += gsLeaf(ex, ey + 6, dir > 0 ? 20 : -20, sc, i % 3);
    s += gsLeaf(ex - dir * 18, ey + 24, dir > 0 ? -34 : 34, sc * .84, (i + 1) % 3);
    if (stage >= 3) s += gsLeaf(bx + dir * len * .5, yy - rise * .45 + 8, dir > 0 ? 40 : -40, sc * .7, (i + 2) % 3);
    if (stage >= 4) {
      fruitsRipe.push([ex + dir * 6, ey + 22, 17 * (0.85 + k * .15), 'ripe']);
      fruitsGreen.push([ex - dir * 20, ey + 38, 14 * (0.85 + k * .15), 'green']);
    }
    if (stage === 3) s += gsFlower(ex + dir * 6, ey - 2, 1.15) + gsFlower(ex - dir * 16, ey + 18, .9);
  }

  /* 叶片 */
  var leafPos = [];
  if (stage >= 1) leafPos.push([bx - 14, by - h * .16, -32, 1.15], [bx + 16, by - h * .27, 32, 1.1]);
  if (stage >= 2) leafPos.push([bx - 20, by - h * .42, -38, 1.25], [bx + 22, by - h * .55, 38, 1.2], [bx - 12, by - h * .64, -30, 1.1]);
  if (stage >= 3) leafPos.push([bx + 26, by - h * .76, 34, 1.05], [bx - 26, by - h * .8, -40, 1.0], [bx + 4, topY + 10, 8, 1.2]);
  if (stage >= 4) leafPos.push([bx - 36, by - h * .6, -48, .95], [bx + 38, by - h * .42, 48, 1.0], [bx - 6, topY + 26, -8, 1.05]);
  if (stage >= 5) leafPos.push([bx + 42, by - h * .64, 42, .95], [bx - 40, by - h * .72, -46, .92], [bx + 16, by - h * .32, 18, 1.1], [bx - 24, by - h * .34, -22, 1.05]);
  for (var kk = 0; kk < leafPos.length; kk++) {
    s += gsLeaf(leafPos[kk][0], leafPos[kk][1], leafPos[kk][2], leafPos[kk][3], kk);
  }

  /* 开花 */
  if (stage === 3) {
    s += gsFlower(bx - 26, topY + 40, 1.3);
    s += gsFlower(bx + 30, topY + 60, 1.15);
    s += gsFlower(bx - 44, by - h * .56, 1.0);
  }

  /* 果实 */
  if (stage >= 4) {
    var fruits = stage === 4 ? fruitsGreen : fruitsRipe.concat(fruitsGreen.slice(0, 2));
    fruits = fruits.concat([
      [bx - 10, by - h * .24, 18, stage >= 5 ? 'ripe' : 'green'],
      [bx + 44, by - h * .36, 16, stage >= 5 ? 'ripe' : 'green'],
      [bx + 8, by - h * .52, 15, stage >= 5 ? 'ripe' : 'green']
    ]);
    for (var f = 0; f < fruits.length; f++) s += gsTomato(fruits[f][0], fruits[f][1], fruits[f][2], fruits[f][3]);
    if (stage >= 5) s += gsTomato(bx + 74, by + 12, 16, 'ripe');
  }

  /* 小植株 */
  if (stage >= 2) {
    s += '<g class="gs-plant2">';
    s += '<path d="M286,486 C283,' + (486 - 40) + ' 289,' + (486 - 76) + ' 286,' + (486 - 104) + '" style="fill:none;stroke:' + gsV('stem') + ';stroke-width:5;stroke-linecap:round"/>';
    s += gsLeaf(286, 486 - 50, -34, 1.0, 2);
    s += gsLeaf(286, 486 - 82, 34, .92, 0);
    if (stage >= 3) s += gsFlower(286, 486 - 98, .95);
    if (stage >= 4) s += gsTomato(286, 486 - 92, 12, stage >= 5 ? 'ripe' : 'green');
    s += '</g>';
  }
  return s + '</g>';
}

function gsTree(x, y, sc) {
  var id = 'gstree' + (++GS_UID);
  var s = '<g class="gs-tree" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">';
  s += '<path d="M-5,8 L-3,-34 L3,-34 L5,8 Z" style="fill:' + gsV('wood2') + '"/>';
  s += '<path d="M-2,-8 L-18,-24" style="stroke:' + gsV('wood2') + ';stroke-width:4;stroke-linecap:round"/>';
  s += '<radialGradient id="' + id + '" cx="38%" cy="26%"><stop offset="0" style="stop-color:' + gsV('treeL') + '"/><stop offset="1" style="stop-color:' + gsV('treeD') + '"/></radialGradient>';
  s += '<circle cx="0" cy="-56" r="34" fill="url(#' + id + ')"/>';
  s += '<circle cx="-24" cy="-44" r="22" fill="url(#' + id + ')"/>';
  s += '<circle cx="24" cy="-46" r="21" fill="url(#' + id + ')"/>';
  s += '<circle cx="-6" cy="-70" r="20" fill="url(#' + id + ')"/>';
  s += '<circle cx="-14" cy="-62" r="10" style="fill:#fff;opacity:.16"/>';
  return s + '</g>';
}

function gsCrate(x, y, sc) {
  var s = '<g class="gs-crate" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">';
  s += '<ellipse cx="0" cy="24" rx="30" ry="6" fill="#1c2a22" opacity=".12"/>';
  s += '<path d="M-24,20 L-20,-8 L20,-8 L24,20 Z" style="fill:' + gsV('wood') + '"/>';
  s += '<path d="M-20,-8 L20,-8 L18,2 L-18,2 Z" style="fill:' + gsV('wood2') + '"/>';
  s += '<path d="M-24,20 L24,20" style="stroke:' + gsV('wood3') + ';stroke-width:2;opacity:.5"/>';
  s += '<path d="M-16,-6 L-13,18 M-6,-6 L-4,18 M5,-6 L6,18 M14,-6 L16,18" style="stroke:' + gsV('wood3') + ';stroke-width:1.6;opacity:.35"/>';
  s += gsTomato(-10, -14, 9, 'ripe') + gsTomato(2, -13, 8, 'ripe') + gsTomato(-2, -4, 8, 'green');
  return s + '</g>';
}

function gsBirdPerch(x, y, sc) {
  return '<g class="gs-robin" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">' +
    '<ellipse cx="0" cy="0" rx="10" ry="7" style="fill:' + gsV('robinBody') + '"/>' +
    '<circle cx="7" cy="-5" r="5.5" style="fill:' + gsV('robinBody') + '"/>' +
    '<circle cx="8.4" cy="-6.6" r="1.2" fill="#1c2a22"/>' +
    '<path d="M12,-4 L17,-3 L12,-2 Z" fill="#f59e0b"/>' +
    '<path d="M-3,-1 C-8,-4 -13,-2 -15,2 C-10,2 -6,3 -2,3 Z" style="fill:' + gsV('robinWing') + '"/>' +
    '<path d="M-8,6 L-13,10 M-2,7 L-4,11" style="stroke:#b48a4a;stroke-width:1.6;stroke-linecap:round"/>' +
    '</g>';
}

function gsMiniTomato() {
  var id = 'gsmini' + (++GS_UID);
  return '<svg viewBox="0 0 18 18" aria-hidden="true">' +
    '<defs><radialGradient id="' + id + '" cx="34%" cy="28%" r="76%">' +
    '<stop offset="0" style="stop-color:var(--gs-tomatoL)"/><stop offset=".6" style="stop-color:var(--gs-tomatoM)"/><stop offset="1" style="stop-color:var(--gs-tomatoD)"/>' +
    '</radialGradient></defs>' +
    '<circle cx="9" cy="10.4" r="6.4" fill="url(#' + id + ')"/>' +
    '<circle cx="6.8" cy="8" r="1.9" fill="#fff" opacity=".5"/>' +
    '<path d="M9,4.4 L11.2,6.6 L9,7.4 L6.8,6.6 Z" style="fill:var(--gs-stemD)"/>' +
    '<path d="M9,4.2 L9,2.6" style="stroke:var(--gs-stemD);stroke-width:1.2;stroke-linecap:round"/>' +
    '</svg>';
}

function gsBeams() {
  return '<g class="gs-beams" opacity=".5">' +
    '<path d="M652,176 L-60,520 L60,520 Z" fill="url(#gsBeamGrad)" opacity=".35"/>' +
    '<path d="M652,176 L180,520 L290,520 Z" fill="url(#gsBeamGrad)" opacity=".22"/>' +
    '<path d="M652,176 L620,520 L760,520 Z" fill="url(#gsBeamGrad)" opacity=".18"/>' +
    '</g>';
}

function gsTreeLine() {
  var pts = [[26, 352, 16], [54, 348, 22], [88, 354, 14], [124, 346, 19], [168, 352, 13], [610, 350, 17], [646, 344, 22], [684, 352, 14], [722, 348, 19], [754, 354, 12]];
  var s = '<g class="gs-treeline">';
  for (var i = 0; i < pts.length; i++) {
    var x = pts[i][0], y = pts[i][1], h = pts[i][2];
    s += '<path d="M' + x + ',' + y + ' L' + (x - h * .55) + ',' + y + ' L' + x + ',' + (y - h * 1.6) + ' L' + (x + h * .55) + ',' + y + ' Z" style="fill:' + gsV('treeline') + ';opacity:.9"/>';
    s += '<path d="M' + x + ',' + (y - h * 1.6) + ' L' + (x + h * .55) + ',' + y + ' L' + (x + h * .05) + ',' + y + ' Z" style="fill:' + gsV('treeline2') + ';opacity:.85"/>';
  }
  return s + '</g>';
}

function gsBasket(x, y, sc) {
  var s = '<g class="gs-basket" transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')">';
  s += '<ellipse cx="0" cy="22" rx="26" ry="5" fill="#1c2a22" opacity=".14"/>';
  s += '<path d="M-24,4 C-24,-8 24,-8 24,4 L17,22 C10,27 -10,27 -17,22 Z" style="fill:' + gsV('basket') + '"/>';
  s += '<path d="M-22,6 C-14,10 14,10 22,6" style="fill:none;stroke:' + gsV('basket2') + ';stroke-width:2;opacity:.8"/>';
  s += '<path d="M-20,12 C-12,16 12,16 20,12" style="fill:none;stroke:' + gsV('basket2') + ';stroke-width:2;opacity:.6"/>';
  s += '<path d="M-18,18 C-10,21 10,21 18,18" style="fill:none;stroke:' + gsV('basket2') + ';stroke-width:2;opacity:.45"/>';
  s += '<path d="M-16,0 C-16,-10 16,-10 16,0" style="fill:none;stroke:' + gsV('basket2') + ';stroke-width:3;stroke-linecap:round"/>';
  s += gsTomato(-8, -6, 9, 'ripe') + gsTomato(5, -8, 8, 'ripe') + gsTomato(-1, -1, 8, 'ripe');
  return s + '</g>';
}

function gsForeground() {
  return '<path d="M0,512 C60,498 130,510 200,506 C120,520 40,520 0,520 Z" style="fill:' + gsV('fg') + ';opacity:.55"/>' +
    '<path d="M800,506 C740,494 668,508 600,504 C680,520 760,520 800,520 Z" style="fill:' + gsV('fg') + ';opacity:.5"/>' +
    '<path d="M320,514 C360,506 400,510 440,514 C400,520 350,520 320,514 Z" style="fill:' + gsV('fg') + ';opacity:.35"/>';
}

function gardenSceneSVG(n) {
  GS_UID = 0;
  var st = pomoStage(n);
  var s = '<svg class="garden-svg" viewBox="0 0 800 520" role="img" aria-label="番茄园插画：' + esc(st.name) + '">';
  s += '<defs>' +
    '<linearGradient id="gsSky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" style="stop-color:var(--gs-sky1)"/>' +
    '<stop offset=".58" style="stop-color:var(--gs-sky2)"/>' +
    '<stop offset="1" style="stop-color:var(--gs-sky3)"/></linearGradient>' +
    '<linearGradient id="gsBeamGrad" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" style="stop-color:var(--gs-beam);stop-opacity:.55"/>' +
    '<stop offset="1" style="stop-color:var(--gs-beam);stop-opacity:0"/></linearGradient>' +
    '<radialGradient id="gsWarm" cx="74%" cy="6%" r="82%">' +
    '<stop offset="0" style="stop-color:var(--gs-warm);stop-opacity:.5"/>' +
    '<stop offset="1" style="stop-color:var(--gs-warm);stop-opacity:0"/></radialGradient>' +
    '<radialGradient id="gsVig" cx="50%" cy="46%" r="76%">' +
    '<stop offset=".62" style="stop-color:#0b1220;stop-opacity:0"/>' +
    '<stop offset="1" style="stop-color:#0b1220;stop-opacity:.16"/></radialGradient>' +
    '</defs>';
  s += '<rect width="800" height="520" fill="url(#gsSky)"/>';
  s += gsBeams();
  s += gsSun(652, 104);
  s += gsMoonDark();
  s += gsCloud(108, 148, 1.05) + gsCloud(512, 96, .9, 'c2') + gsCloud(288, 178, .68, 'c3') + gsCloud(736, 190, .5);
  s += gsBird(206, 130, .85, -6) + gsBird(252, 114, .65, 4) + gsBird(596, 158, .7, -4);
  s += gsHills();
  s += gsTreeLine();
  s += gsTree(62, 404, 1.0);
  s += gsTree(760, 410, .7);
  s += gsFence(60, 340, 7);
  s += gsMeadow();
  s += gsPath();
  s += gsBed();
  s += gsCrate(126, 492, .78);
  s += gsBasket(210, 490, .95);
  s += gsGardenPlant(n, st);
  s += gsGrass(292, 508, 1.2) + gsGrass(330, 514, .9) + gsGrass(524, 512, 1.05) + gsGrass(668, 506, .95) + gsGrass(704, 514, .8);
  s += gsFlower(322, 496, 1.1) + gsFlower(352, 508, .85) + gsFlower(636, 502, .95) + gsFlower(688, 514, .8) + gsFlower(274, 500, .75);
  s += gsMushroom(304, 512, 1.0) + gsMushroom(700, 512, .85);
  s += gsCan(646, 470, 1.05);
  s += gsButterfly(548, 250, 1.15) + gsButterfly(300, 226, .85, 'b2');
  s += gsBirdPerch(120, 328, .9);
  if (n >= 6) s += gsBee(352, 300, 1.1);
  s += gsPollen();
  s += gsForeground();
  s += '<rect width="800" height="520" fill="url(#gsWarm)" pointer-events="none"/>';
  s += '<rect width="800" height="520" fill="url(#gsVig)" pointer-events="none"/>';
  return s + '</svg>';
}

function gsMoonDark() {
  /* 深色主题下由 CSS 隐藏太阳/显示月亮 */
  return '<g class="gs-night"><circle cx="652" cy="104" r="26" style="fill:var(--gs-moon)"/><circle cx="662" cy="98" r="24" style="fill:var(--gs-sky1)"/><circle cx="560" cy="70" r="1.6" style="fill:#fff;opacity:.7"/><circle cx="600" cy="120" r="1.2" style="fill:#fff;opacity:.6"/><circle cx="480" cy="60" r="1.4" style="fill:#fff;opacity:.55"/><circle cx="720" cy="170" r="1.2" style="fill:#fff;opacity:.5"/></g>';
}

function pomoPlantSVG(n) { return gardenSceneSVG(n); }

/* ---------------- 启动 ---------------- */
pomoInitDemo();
if (window.CFA_DEMO) { try { seedDemoProgress(); seedDemoPomo(); } catch (e) { } }
try {
  var h0 = (location.hash || '').slice(1);
  var stageMatch = /^garden-stage-(\d+)$/.exec(h0);
  if (stageMatch) {
    var sn = +stageMatch[1];
    var ss = [];
    for (var si = 0; si < sn; si++) ss.push({ date: todayISO(), min: 25, ts: Date.now() - si * 60000, task: '演示' });
    DB.pomo = { sessions: ss, totalMin: sn * 25, toms: sn };
    state.view = 'garden';
  }
  var demoMatch = /^(today|bank|plan|progress|diary)-demo$/.exec(h0);
  if (demoMatch) {
    seedDemoProgress();
    state.view = demoMatch[1];
    if (demoMatch[1] === 'bank') bankState.pick = '1-18';
  } else {
    h0 = h0.replace(/-(?:demo|dark)\b/g, '');
    if (h0 && (VIEWS[h0] || h0 === 'quiz')) state.view = h0;
  }
} catch (e) { }
if (state.view === 'quiz' && !quiz) startQuiz(shuffle(QS.slice()).slice(0, 5), '快速练习', 'practice');
else render();
})();
