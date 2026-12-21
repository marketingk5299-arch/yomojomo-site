/* 요모조모 관리자 모드
   사이트 화면 그대로 글줄을 고치고, 저장하면 깃헙에 올린 뒤 사이트를 다시 짓는다.
   켜는 법: 주소 끝에 ?edit=1 을 붙인다. 한 번 켜면 다른 쪽으로 옮겨도 계속 켜져 있다.
   열쇠(토큰)는 이 브라우저에만 저장되고 아무 데도 보내지 않는다. */
(function () {
  'use strict';
  if (window.__yomoEdit) return;
  window.__yomoEdit = true;

  var OWNER = 'marketingk5299-arch', REPO = 'yomojomo';
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
  var WF = 'rebuild.yml';
  var FILES = ['articles.json', 'editor.json', 'editor-log.json', 'corrections.json',
               'site-text.json', 'site-style.json'];

  /* 꾸밈을 고칠 수 있는 자리들.
     아무 데나 누르게 하면 엉뚱한 곳이 잡히므로, 이름을 붙인 자리만 고르게 한다.
     누른 곳에서 위로 올라가며 맨 먼저 맞는 것을 고른다(안쪽이 먼저). */
  var PARTS = [
    { s: '.enote .elab',      n: '띠 이름표 (편집 노트·정정 기록)' },
    { s: '.enote .edate',     n: '띠 날짜' },
    { s: '.enote .etext',     n: '띠 한마디' },
    { s: '.enote .erow',      n: '띠 한 줄 전체' },
    { s: '.epast .edate',     n: '펼친 줄의 날짜' },
    { s: '.epast .ctitle',    n: '펼친 줄의 글 제목' },
    { s: '.epast li a',       n: '펼친 줄 전체' },
    { s: '.enote',            n: '띠 상자' },
    { s: '.art-head h1',      n: '글 제목' },
    { s: '.article .lead',    n: '머릿글' },
    { s: '.art-head .meta',   n: '글 날짜' },
    { s: '.article h2.sec',   n: '소제목' },
    { s: '.box-sum li',       n: '3줄 요약 한 줄' },
    { s: '.box-sum',          n: '3줄 요약 상자' },
    { s: '.box-key li',       n: '기억하세요 한 줄' },
    { s: '.box-key',          n: '기억하세요 상자' },
    { s: '.quote',            n: '인용' },
    { s: '.oneline',          n: '한 줄 정리' },
    { s: '.cpnote',           n: '무엇을 보면 아나 – 설명' },
    { s: '.checkpt',          n: '무엇을 보면 아나 상자' },
    { s: '.cases .what',      n: '사례 설명' },
    { s: '.corrlist .cdate',  n: '정정 기록 날짜' },
    { s: '.corrlist .clink',  n: '정정 기록 글 제목' },
    { s: '.corrlist .cwhy',   n: '정정 기록 – 왜' },
    { s: '.corr-item dd',     n: '정정 기록 – 무엇' },
    { s: '.enote-item .etext', n: '편집 노트 한 줄' },
    { s: '.enote-item .edate', n: '편집 노트 날짜' },
    { s: '.article p',        n: '본문 문단' },
    { s: '.nav a.nv',         n: '메뉴 글자' },
    { s: '.card h3',          n: '목록 카드 제목' },
    { s: '.card .dek',        n: '목록 카드 설명' },
    /* 2026-09-29 더함. 카드 글자는 실제로 span.h3 / span.p 라서 위 두 줄로는 안 잡혔다. */
    { s: '.card .h3',         n: '목록 카드 제목' },
    { s: '.card .p',          n: '목록 카드 설명' },
    { s: '.card .cat',        n: '목록 카드 분야 딱지' },
    /* 홈 「오늘 같이 읽기」 두 칸 (같이 읽기 · 밑바탕) */
    { s: '.tr-h i',           n: '두 칸 제목 옆 알약 (같이 읽기·밑바탕)' },
    { s: '.tr-h',             n: '두 칸 제목' },
    { s: '.tr-d',             n: '두 칸 설명 한 줄' },
    { s: '.tr-cat',           n: '두 칸 글 분야 딱지' },
    { s: '.tr-t',             n: '두 칸 글 제목' },
    { s: '.tr-s',             n: '밑바탕 「이어져요」 알약' },
    { s: '.tr-n',             n: '두 칸 번호' },
    { s: '.tr-why summary',   n: '「왜 이 셋일까요」 글자' },
    { s: '.tr-wl li',         n: '「왜 이 셋일까요」 한 줄' },
    { s: '.tr-why',           n: '「왜 이 셋일까요」 상자' },
    { s: '.tr-more',          n: '「모두 보기」 단추' },
    { s: '.tr-pick',          n: '같이 읽기 칸' },
    { s: '.tr-basic',         n: '밑바탕 칸' },
    /* 홈의 다른 자리 */
    { s: '.tagline .lead-label', n: '「오늘의 머리 해설」 이름' },
    { s: '.sec-title',        n: '목록 소제목 (최근 해설 등)' },
    { s: '.mmore',            n: '휴대폰 「더 보기」 단추' },
    { s: '.nv-cats a.nv',     n: '분야 메뉴 (휴대폰은 폴더 탭)' },
    /* 같이 읽기 쪽 · 밑바탕 쪽 */
    { s: '.pk-why',           n: '같이 읽기 쪽 – 까닭' },
    { s: '.pk-note',          n: '같이 읽기 쪽 – 글마다 한 줄' },
    { s: '.pk-run',           n: '같이 읽기 쪽 – 회차 상자' },
    { s: '.bj',               n: '분야 고르기 단추' },
    { s: '.bs-tag',           n: '밑바탕 글 – 「밑바탕」 딱지' }
  ];

  /* 고칠 수 있는 성질만 받는다. 아무 글자나 넣어 사이트를 망가뜨리지 못하게. */
  var OKPROP = {
    'font-size': /^[\d.]+px$/, 'line-height': /^[\d.]+$/, 'font-weight': /^(400|500|600|700|800)$/,
    'color': /^#[0-9a-f]{6}$/i, 'background': /^(#[0-9a-f]{6}|transparent)$/i,
    'padding-top': /^[\d.]+px$/, 'padding-bottom': /^[\d.]+px$/,
    'padding-left': /^[\d.]+px$/, 'padding-right': /^[\d.]+px$/,
    'margin-top': /^-?[\d.]+px$/, 'margin-bottom': /^-?[\d.]+px$/,
    'order': /^-?\d+$/, 'text-align': /^(left|center|right)$/,
    'display': /^none$/
  };

  var tok = '', branch = 'main';
  var data = {};   // 파일이름 → 자바스크립트 값
  var orig = {};   // 처음 읽은 그대로
  var bind = [];   // {file, path, el}
  var missing = {};// 저장소에 아직 없는 파일
  var dirty = false;

  /* ── 자잘한 도구 ── */
  function bare(s) { return String(s == null ? '' : s).replace(/\s+/g, ''); }
  function get(o, p) { return p.split('.').reduce(function (x, k) { return x == null ? x : x[k]; }, o); }
  function set(o, p, v) {
    var ks = p.split('.'), last = ks.pop();
    ks.reduce(function (x, k) { return x[k]; }, o)[last] = v;
  }
  function b64dec(s) {
    var b = atob(String(s).replace(/\s/g, '')), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new TextDecoder('utf-8').decode(u);
  }
  function b64enc(t) {
    var u = new TextEncoder().encode(t), s = '', i;
    for (i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function fromDom(el) {
    var h = '';
    [].forEach.call(el.childNodes, function (n) {
      if (n.nodeType === 3) h += n.nodeValue;
      else if (n.nodeName === 'BR') h += '\n';
      else h += n.textContent;
    });
    return h.replace(/ /g, ' ').replace(/\r/g, '')
            .replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
  }

  /* ── 아래쪽 띠 ── */
  var css = document.createElement('style');
  css.textContent = [
    '#yo-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;',
    'align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;background:#111418;color:#fff;',
    "font:700 13.5px/1.5 Pretendard,-apple-system,'Malgun Gothic',sans-serif;",
    'box-shadow:0 -2px 16px rgba(0,0,0,.25)}',
    '#yo-bar button{font:inherit;border:0;border-radius:8px;padding:8px 14px;cursor:pointer;',
    'background:#2b323b;color:#fff}',
    '#yo-bar button:hover{background:#3d4650}',
    '#yo-bar button.go{background:#8ed600;color:#10210a}',
    '#yo-bar button.go:hover{background:#9ee80b}',
    '#yo-bar button:disabled{opacity:.4;cursor:default}',
    '#yo-bar button.on{background:#0ea5e9;color:#fff}',
    '#yo-bar input{font:500 13px/1.5 inherit;border:0;border-radius:8px;padding:8px 10px;width:320px;',
    'background:#fff;color:#111}',
    '#yo-say{flex:1 1 100%;font-weight:500;color:#c8d0da;white-space:pre-wrap}',
    '#yo-say.err{color:#ffb4a0;font-weight:700}',
    '#yo-say.ok{color:#c6f06a;font-weight:700}',
    '@media (max-width:620px){#yo-bar{padding:8px 10px;gap:6px;font-size:12.5px}',
    '#yo-bar button{padding:7px 10px;font-size:12.5px}',
    '#yo-bar input{width:100%}#yo-say{font-size:12px}}',
    '[data-yo]{outline:0;border-radius:6px;margin:0 -4px;padding:0 4px;',
    'box-shadow:inset 0 0 0 1px rgba(142,214,0,.55);cursor:text}',
    '[data-yo]:hover{background:#f7fbe9}',
    '[data-yo]:focus{background:#fbfde9;box-shadow:inset 0 0 0 2px #8ed600}',
    '[data-yo].bad{background:#fff2ec;box-shadow:inset 0 0 0 2px #c2410c}',
    /* 꾸밈 고치기 */
    'body.yo-dz [data-yo]{box-shadow:none;cursor:default}',
    '.yo-hi{outline:2px dashed #0ea5e9 !important;outline-offset:1px;cursor:pointer !important}',
    '.yo-sel{outline:2px solid #0ea5e9 !important;outline-offset:1px;background:#e0f4ff80 !important}',
    '#yo-pan{position:fixed;left:0;right:0;z-index:2147483000;background:#fff;color:#111418;',
    'border-top:1px solid #d7dce3;box-shadow:0 -2px 16px rgba(0,0,0,.14);padding:12px 14px;',
    "font:500 13px/1.6 Pretendard,-apple-system,'Malgun Gothic',sans-serif;max-height:44vh;overflow:auto}",
    '#yo-pan h4{margin:0 0 9px;font-size:14px}',
    '#yo-pan h4 i{font-style:normal;color:#6b7684;font-weight:500;font-size:12px;margin-left:6px}',
    '#yo-pan .r{display:flex;align-items:center;gap:6px;margin:0 0 7px;flex-wrap:wrap}',
    '#yo-pan .r > b{flex:0 0 96px;font-size:12.5px;color:#3d4650}',
    '#yo-pan .r button{border:1px solid #e6e9ee;background:#fff;color:#3d4650;border-radius:8px;',
    'padding:5px 11px;font:700 13px inherit;cursor:pointer;min-width:34px}',
    '#yo-pan .r button:hover{border-color:#111418;color:#111418}',
    '#yo-pan .r button.on{background:#111418;border-color:#111418;color:#fff}',
    '#yo-pan .r .v{min-width:56px;text-align:center;color:#6b7684;font-size:12.5px}',
    '#yo-pan .r input[type=color]{width:38px;height:30px;padding:0;border:1px solid #e6e9ee;border-radius:8px;background:#fff}',
    '#yo-pan .foot{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}',
    '#yo-pan .foot button{border:0;border-radius:8px;padding:8px 14px;font:700 13px inherit;cursor:pointer;background:#f0f2f5}',
    '#yo-pan .foot button.warn{background:#fff1ec;color:#c2410c}',
    '@media (max-width:620px){#yo-pan .r > b{flex:0 0 100%}}',
    /* 휴대폰 미리보기 */
    '#yo-ph-wrap{position:fixed;top:0;right:0;bottom:0;width:412px;z-index:2147482000;',
    'background:#e9edf2;border-left:1px solid #d7dce3;box-shadow:-2px 0 18px rgba(0,0,0,.14);',
    "display:flex;flex-direction:column;font:700 12.5px/1.5 Pretendard,-apple-system,'Malgun Gothic',sans-serif}",
    '#yo-ph-bar{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;',
    'background:#111418;color:#fff}',
    '#yo-ph-bar button{font:inherit;border:0;border-radius:7px;padding:6px 10px;cursor:pointer;',
    'background:#2b323b;color:#fff}',
    '#yo-ph-bar button:hover{background:#3d4650}',
    '#yo-ph-wrap iframe{flex:1;width:390px;margin:10px auto;border:0;background:#fff;',
    'border-radius:14px;box-shadow:0 2px 14px rgba(0,0,0,.14)}',
    'html.yo-ph body{padding-right:412px}',
    '@media (max-width:980px){#yo-ph-wrap{width:100%;left:0}html.yo-ph body{padding-right:0}}'
  ].join('');
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.id = 'yo-bar';
  bar.innerHTML =
    '<b>관리자</b>' +
    '<span id="yo-mid"></span>' +
    '<span style="flex:1"></span>' +
    '<button id="yo-word">글자도 고치기</button>' +
    '<button id="yo-css">꾸밈 고치기</button>' +
    '<button id="yo-ph">휴대폰으로 보기</button>' +
    '<button id="yo-save" class="go" disabled>저장하고 다시 짓기</button>' +
    '<button id="yo-off">끄기</button>' +
    '<span id="yo-say"></span>';
  document.body.appendChild(bar);

  // 띠가 글을 가리지 않게 아래를 그만큼 비워 둔다
  function pad() {
    var h = bar.offsetHeight;
    var p = document.getElementById('yo-pan');
    if (p && !p.hidden) { p.style.bottom = h + 'px'; h += p.offsetHeight; }
    document.body.style.paddingBottom = (h + 16) + 'px';
  }
  pad();
  window.addEventListener('resize', pad);
  if (window.ResizeObserver) new ResizeObserver(pad).observe(bar);

  function say(t, k) {
    var s = document.getElementById('yo-say');
    s.textContent = t || '';
    s.className = k || '';
    pad();
  }
  function count() {
    var n = 0;
    bind.forEach(function (b) {
      if (get(data[b.file], b.path) !== get(orig[b.file], b.path)) n++;
    });
    document.getElementById('yo-save').disabled = !changed().length;
    return n;
  }

  document.getElementById('yo-off').onclick = function () {
    try { localStorage.removeItem('yomo-edit'); } catch (e) {}
    dirty = false;
    location.href = location.pathname;
  };
  var wordMode = false;
  document.getElementById('yo-word').onclick = function () {
    wordMode = !wordMode;
    this.style.background = wordMode ? '#c2410c' : '';
    say(wordMode ? '글자까지 고칠 수 있게 했습니다. 저장할 때 몇 군데인지 확인받습니다.'
                 : '다시 줄바꿈·띄어쓰기만 됩니다.', 'ok');
  };

  /* ── 열쇠 ── */
  try { tok = localStorage.getItem('yomo-gh') || ''; } catch (e) {}
  if (!tok) {
    askKey();
  } else {
    start();
  }

  function askKey() {
    var m = document.getElementById('yo-mid');
    m.innerHTML = '<input id="yo-key" type="password" placeholder="GitHub 열쇠를 붙여넣으세요">'
                + ' <button id="yo-keyok" class="go">확인</button>';
    say('처음 한 번만 합니다. 열쇠는 이 브라우저 안에만 저장되고 어디로도 보내지 않습니다.');
    document.getElementById('yo-key').focus();
    document.getElementById('yo-keyok').onclick = function () {
      var v = document.getElementById('yo-key').value.trim();
      if (!v) return;
      tok = v;
      try { localStorage.setItem('yomo-gh', v); } catch (e) {}
      m.innerHTML = '';
      start();
    };
    document.getElementById('yo-key').onkeydown = function (e) {
      if (e.key === 'Enter') document.getElementById('yo-keyok').click();
    };
  }

  /* ── 깃헙에서 읽기 ── */
  function gh(path, opt) {
    opt = opt || {};
    opt.headers = Object.assign({
      'Authorization': 'Bearer ' + tok,
      'Accept': opt.raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    }, opt.headers || {});
    if (opt.body && typeof opt.body !== 'string') opt.body = JSON.stringify(opt.body);
    return fetch(API + path, opt).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          throw new Error(r.status + ' ' + (t || '').slice(0, 180));
        });
      }
      if (r.status === 204) return null;
      return opt.raw ? r.text() : r.json();
    });
  }

  async function start() {
    try {
      say('깃헙에서 글을 가져오는 중…');
      var repo = await gh('');
      branch = repo.default_branch || 'main';
      for (var i = 0; i < FILES.length; i++) {
        var f = FILES[i];
        try {
          var t = await gh('/contents/' + f + '?ref=' + branch, { raw: true });
          data[f] = JSON.parse(t);
          orig[f] = JSON.parse(t);
        } catch (e) { data[f] = null; orig[f] = null; missing[f] = true; }
      }
      // 아직 없는 파일이라도 꾸밈은 새로 만들 수 있어야 한다
      if (!data['site-style.json']) { data['site-style.json'] = {}; orig['site-style.json'] = {}; }
      paint();
      hook();
    } catch (e) {
      var m = String(e.message || e);
      if (/^401|^403/.test(m)) {
        try { localStorage.removeItem('yomo-gh'); } catch (x) {}
        tok = '';
        say('열쇠가 맞지 않습니다. 다시 넣어주세요.\n' + m, 'err');
        askKey();
      } else {
        say('가져오지 못했습니다: ' + m, 'err');
      }
    }
  }

  /* ── 화면의 글과 파일의 글을 맞춰 붙인다 ── */
  function fields() {
    var out = [];
    var p = location.pathname;
    var mArt = p.match(/\/article\/([^/]+)\//);

    if (mArt && data['articles.json']) {
      var slug = decodeURIComponent(mArt[1]);
      var arr = data['articles.json'];
      var idx = -1;
      for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].slug === slug) { idx = i; break; }
      if (idx < 0) return out;
      var a = arr[idx], P = idx + '.';
      var add = function (path) { if (typeof get(arr, path) === 'string') out.push({ file: 'articles.json', path: path }); };
      add(P + 'intro');
      (a.summary || []).forEach(function (_, j) { add(P + 'summary.' + j); });
      (a.sections || []).forEach(function (s, si) {
        (s.paragraphs || []).forEach(function (_, pi) { add(P + 'sections.' + si + '.paragraphs.' + pi); });
      });
      add(P + 'quote');
      (a.cases || []).forEach(function (_, ci) { add(P + 'cases.' + ci + '.what'); });
      add(P + 'checkPoint.note');
      add(P + 'oneLine');
      (a.remember || []).forEach(function (_, j) { add(P + 'remember.' + j); });
      // 바닥글은 어느 쪽에나 있으므로 기사 쪽에서도 고칠 수 있게 붙인다
      stext(out);
      return out;
    }

    stext(out);
    if (data['editor.json'] && typeof data['editor.json'].note === 'string')
      out.push({ file: 'editor.json', path: 'note' });
    (data['editor-log.json'] || []).forEach(function (r, i) {
      if (r && typeof r.note === 'string') out.push({ file: 'editor-log.json', path: i + '.note' });
    });
    (data['corrections.json'] || []).forEach(function (c, i) {
      if (c && typeof c.what === 'string') out.push({ file: 'corrections.json', path: i + '.what' });
      if (c && typeof c.why === 'string') out.push({ file: 'corrections.json', path: i + '.why' });
    });
    return out;
  }

  // 어느 쪽에나 붙어 있는 고정 문구들(머릿글·바닥글). 화면 전체에서 찾는다.
  function stext(out) {
    var d = data['site-text.json'];
    if (!d) return;
    Object.keys(d).forEach(function (k) {
      if (typeof d[k] === 'string') out.push({ file: 'site-text.json', path: k, whole: true });
    });
  }

  var SEL = 'p,li,dd,dt,div,blockquote,span,figcaption,td,h2,h3';

  function findEl(root, val) {
    var t = bare(val);
    if (t.length < 2) return null;
    var hits = [], all = root.querySelectorAll(SEL);
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.getAttribute('data-yo') != null) continue;
      if (e.closest('#yo-bar')) continue;
      if (bare(e.textContent) === t) hits.push(e);
    }
    for (var j = 0; j < hits.length; j++) {
      var inner = false;
      for (var k = 0; k < hits.length; k++) if (j !== k && hits[j].contains(hits[k])) { inner = true; break; }
      if (!inner) return hits[j];
    }
    return null;
  }

  function hook() {
    // 접혀 있는 것들을 모두 펴 둔다
    [].forEach.call(document.querySelectorAll('details'), function (d) { d.open = true; });

    var root = location.pathname.indexOf('/article/') >= 0
      ? (document.querySelector('article.article') || document.body)
      : document.body;

    var list = fields(), miss = 0;
    bind = [];
    list.forEach(function (f) {
      var v = get(data[f.file], f.path);
      var el = findEl(f.whole ? document.body : root, v);
      if (!el) { if (!f.whole) miss++; return; }
      el.setAttribute('data-yo', f.file + '|' + f.path);
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'false');
      bind.push({ file: f.file, path: f.path, el: el });
    });

    if (!bind.length) {
      say('이 쪽에서 고칠 수 있는 글을 못 찾았습니다. 홈이나 기사 쪽에서 해보세요.', 'err');
      return;
    }
    // 목록 쪽은 화면에 몇 개만 보여주므로, 안 보이는 글이 있는 게 정상이다.
    // 기사 쪽에서만 「못 찾음」을 알린다. 거기서 안 잡히면 진짜 이상한 것이라서다.
    var isArt = location.pathname.indexOf('/article/') >= 0;
    document.getElementById('yo-mid').textContent =
      '고칠 수 있는 곳 ' + bind.length + '군데'
      + (isArt && miss ? ' (' + miss + '군데는 못 찾음)'
        : (miss ? ' · 나머지 ' + miss + '개는 「모두 보기」 쪽에 있습니다' : ''));
    say('글 안에서 엔터를 치면 줄이 바뀝니다. 다 하면 [저장하고 다시 짓기].', 'ok');
    listen(document.body);
  }

  function listen(root) {
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var el = e.target.closest && e.target.closest('[data-yo]');
      if (!el) return;
      e.preventDefault();
      var s = window.getSelection(); if (!s.rangeCount) return;
      var r = s.getRangeAt(0); r.deleteContents();
      var br = document.createElement('br'); r.insertNode(br);
      r.setStartAfter(br); r.collapse(true);
      s.removeAllRanges(); s.addRange(r);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, true);

    root.addEventListener('paste', function (e) {
      var el = e.target.closest && e.target.closest('[data-yo]');
      if (!el) return;
      e.preventDefault();
      document.execCommand('insertText', false,
        (e.clipboardData || window.clipboardData).getData('text/plain'));
    }, true);

    root.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (a && a.closest('[data-yo]')) e.preventDefault();
    }, true);

    root.addEventListener('input', function (e) {
      var el = e.target.closest && e.target.closest('[data-yo]');
      if (!el) return;
      var k = el.getAttribute('data-yo'), i = k.indexOf('|');
      var file = k.slice(0, i), path = k.slice(i + 1);
      var v = fromDom(el);
      set(data[file], path, v);
      dirty = true;
      var ok = wordMode || bare(get(orig[file], path)) === bare(v);
      el.classList.toggle('bad', !ok);
      var n = count();
      say(ok ? (n ? n + '군데 고쳤습니다.' : '') : '글자가 바뀌었습니다. 되돌리거나 [글자도 고치기]를 켜세요.',
          ok ? 'ok' : 'err');
      phSoon();
    }, true);
  }

  /* ── 꾸밈 고치기 ───────────────────────────────────────────────
     화면에서 한 곳을 누르면, 그 자리에 쓸 수 있는 손잡이만 아래에 펼쳐진다.
     바꾸는 즉시 눈앞에서 바뀌고, [저장하고 다시 짓기] 를 눌러야 진짜 올라간다. */
  var dz = false, sel = null, hi = null;
  var sheet = document.createElement('style');
  sheet.id = 'yo-sheet';
  document.head.appendChild(sheet);

  function ss() { return data['site-style.json'] || (data['site-style.json'] = {}); }

  function paint() {
    var o = ss(), out = [];
    Object.keys(o).forEach(function (k) {
      var d = o[k], body = [];
      Object.keys(d || {}).forEach(function (p) {
        if (OKPROP[p] && OKPROP[p].test(String(d[p]))) body.push(p + ':' + d[p] + ' !important');
      });
      if (body.length) out.push(k + '{' + body.join(';') + '}');
    });
    sheet.textContent = out.join('\n');
  }

  function partOf(el) {
    var best = null, bestEl = null;
    for (var i = 0; i < PARTS.length; i++) {
      var m = el.closest ? el.closest(PARTS[i].s) : null;
      if (!m) continue;
      if (!bestEl || bestEl.contains(m)) { best = PARTS[i]; bestEl = m; }
    }
    return best ? { part: best, el: bestEl } : null;
  }

  var pan = document.createElement('div');
  pan.id = 'yo-pan';
  pan.hidden = true;
  document.body.appendChild(pan);

  function cur(prop) {
    var d = ss()[sel.part.s] || {};
    if (d[prop] != null) return String(d[prop]);
    var cs = getComputedStyle(sel.el);
    if (prop === 'line-height') {
      var lh = parseFloat(cs.lineHeight), fs = parseFloat(cs.fontSize);
      return (lh && fs) ? (Math.round(lh / fs * 100) / 100) + '' : '1.6';
    }
    if (prop === 'order') return cs.order === 'normal' ? '0' : cs.order;
    if (prop === 'color' || prop === 'background') {
      var v = prop === 'color' ? cs.color : cs.backgroundColor;
      var m = v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return '#000000';
      if (m[4] !== undefined && parseFloat(m[4]) === 0) return prop === 'background' ? 'transparent' : '#000000';
      return '#' + [m[1], m[2], m[3]].map(function (x) {
        return ('0' + (+x).toString(16)).slice(-2);
      }).join('');
    }
    return cs[prop.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] || '';
  }
  function put(prop, val) {
    var o = ss(), k = sel.part.s;
    o[k] = o[k] || {};
    if (val === null) delete o[k][prop]; else o[k][prop] = val;
    if (!Object.keys(o[k]).length) delete o[k];
    dirty = true; paint(); count(); drawPan(); phSoon();
  }
  function bump(prop, step, min, max, unit) {
    var v = parseFloat(cur(prop)) || 0;
    v = Math.round((v + step) * 100) / 100;
    if (v < min) v = min; if (v > max) v = max;
    put(prop, unit ? v + unit : v + '');
  }

  function drawPan() {
    if (!sel) { pan.hidden = true; pad(); return; }
    var flexKid = sel.el.parentElement &&
      /flex/.test(getComputedStyle(sel.el.parentElement).display);
    var mine = ss()[sel.part.s] || {};
    var h = '<h4>' + sel.part.n + '<i>' + sel.part.s + '</i></h4>';
    if (flexKid) h += row('자리 (앞뒤)',
        '<button data-a="o-">맨 앞으로</button><span class="v">' + cur('order') + '</span>'
      + '<button data-a="o+">맨 뒤로</button><button data-a="o0">원래 자리</button>');
    h += row('글씨 크기', '<button data-a="fs-">－</button><span class="v">' + cur('font-size') + '</span><button data-a="fs+">＋</button>');
    h += row('굵기',
        ['400', '500', '700', '800'].map(function (w) {
          return '<button data-a="w' + w + '" class="' + (cur('font-weight') === w ? 'on' : '') + '">'
            + ({ '400': '보통', '500': '조금', '700': '굵게', '800': '더 굵게' })[w] + '</button>';
        }).join(''));
    h += row('줄 간격', '<button data-a="lh-">－</button><span class="v">' + cur('line-height') + '</span><button data-a="lh+">＋</button>');
    h += row('글씨 색', '<input type="color" data-c="color" value="' + cur('color') + '">'
        + '<button data-a="cx">원래대로</button>');
    h += row('바탕색', '<input type="color" data-c="background" value="'
        + (cur('background') === 'transparent' ? '#ffffff' : cur('background')) + '">'
        + '<button data-a="bgx">없애기</button>');
    h += row('위아래 여백',
        '<button data-a="pt-">위－</button><span class="v">' + cur('padding-top') + '</span><button data-a="pt+">위＋</button>'
      + '<button data-a="pb-">아래－</button><span class="v">' + cur('padding-bottom') + '</span><button data-a="pb+">아래＋</button>');
    h += row('좌우 여백',
        '<button data-a="pl-">왼－</button><span class="v">' + cur('padding-left') + '</span><button data-a="pl+">왼＋</button>'
      + '<button data-a="pr-">오른－</button><span class="v">' + cur('padding-right') + '</span><button data-a="pr+">오른＋</button>');
    h += row('바깥 틈',
        '<button data-a="mt-">위－</button><span class="v">' + cur('margin-top') + '</span><button data-a="mt+">위＋</button>'
      + '<button data-a="mb-">아래－</button><span class="v">' + cur('margin-bottom') + '</span><button data-a="mb+">아래＋</button>');
    h += row('글 정렬', ['left', 'center', 'right'].map(function (a) {
        return '<button data-a="t' + a + '" class="' + (cur('text-align') === a ? 'on' : '') + '">'
          + ({ left: '왼쪽', center: '가운데', right: '오른쪽' })[a] + '</button>';
      }).join(''));
    h += row('숨기기', '<button data-a="hide" class="' + (mine.display === 'none' ? 'on' : '') + '">안 보이게</button>');
    h += '<div class="foot">'
      + '<button class="warn" data-a="reset">이 부분 처음으로</button>'
      + '<button data-a="close">닫기</button>'
      + '<span style="flex:1"></span>'
      + '<span style="color:#6b7684">고친 자리 ' + Object.keys(ss()).length + '곳</span>'
      + '</div>';
    pan.innerHTML = h;
    pan.hidden = false;
    pad();
  }
  function row(label, inner) { return '<div class="r"><b>' + label + '</b>' + inner + '</div>'; }

  pan.addEventListener('input', function (e) {
    var c = e.target.getAttribute && e.target.getAttribute('data-c');
    if (c) put(c, e.target.value);
  });
  pan.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !sel) return;
    var a = b.getAttribute('data-a');
    if (a === 'close') { clearSel(); return; }
    if (a === 'reset') { delete ss()[sel.part.s]; dirty = true; paint(); count(); drawPan(); return; }
    if (a === 'hide') { put('display', (ss()[sel.part.s] || {}).display === 'none' ? null : 'none'); return; }
    if (a === 'cx') { put('color', null); return; }
    if (a === 'bgx') { put('background', 'transparent'); return; }
    if (a[0] === 'w') { put('font-weight', a.slice(1)); return; }
    if (a[0] === 't') { put('text-align', a.slice(1)); return; }
    if (a === 'o-') { put('order', '-1'); return; }
    if (a === 'o+') { put('order', '9'); return; }
    if (a === 'o0') { put('order', null); return; }
    var map = { fs: ['font-size', 0.5, 8, 60, 'px'], lh: ['line-height', 0.05, 1, 3, ''],
      pt: ['padding-top', 2, 0, 120, 'px'], pb: ['padding-bottom', 2, 0, 120, 'px'],
      pl: ['padding-left', 2, 0, 120, 'px'], pr: ['padding-right', 2, 0, 120, 'px'],
      mt: ['margin-top', 2, -40, 120, 'px'], mb: ['margin-bottom', 2, -40, 120, 'px'] };
    var k = a.slice(0, 2), sgn = a.slice(2) === '+' ? 1 : -1;
    if (map[k]) bump(map[k][0], map[k][1] * sgn, map[k][2], map[k][3], map[k][4]);
  });

  function clearSel() {
    if (sel) sel.el.classList.remove('yo-sel');
    sel = null; pan.hidden = true; pad();
    say('고칠 곳을 눌러보세요. 누른 자리 이름이 아래에 나옵니다.');
  }
  function onOver(e) {
    if (!dz) return;
    if (e.target.closest('#yo-pan,#yo-bar')) return;
    var f = partOf(e.target);
    if (hi && hi !== (f && f.el)) hi.classList.remove('yo-hi');
    hi = f ? f.el : null;
    if (hi && hi !== (sel && sel.el)) hi.classList.add('yo-hi');
  }
  function onPick(e) {
    if (!dz) return;
    if (e.target.closest('#yo-pan,#yo-bar')) return;
    e.preventDefault(); e.stopPropagation();
    var f = partOf(e.target);
    if (!f) { say('여기는 아직 못 고칩니다. 글이나 띠, 상자 쪽을 눌러보세요.', 'err'); return; }
    if (sel) sel.el.classList.remove('yo-sel');
    if (hi) hi.classList.remove('yo-hi');
    sel = f; sel.el.classList.add('yo-sel');
    say('');
    drawPan();
  }

  document.getElementById('yo-css').onclick = function () {
    dz = !dz;
    this.className = dz ? 'on' : '';
    document.body.classList.toggle('yo-dz', dz);
    [].forEach.call(document.querySelectorAll('[data-yo]'), function (e) {
      if (dz) e.removeAttribute('contenteditable');
      else e.setAttribute('contenteditable', 'true');
    });
    if (dz) {
      document.addEventListener('mouseover', onOver, true);
      document.addEventListener('click', onPick, true);
      say('꾸밈 고치기를 켰습니다. 고칠 곳을 눌러보세요.', 'ok');
    } else {
      document.removeEventListener('mouseover', onOver, true);
      document.removeEventListener('click', onPick, true);
      if (hi) hi.classList.remove('yo-hi');
      clearSel();
      say('다시 글을 고칠 수 있습니다.', 'ok');
    }
  };

  /* ── 휴대폰으로 보기 ───────────────────────────────────────────
     지금 화면(고친 것까지 그대로)을 390px 폭 틀 안에 다시 그린다.
     폭이 진짜로 좁아지므로 휴대폰용 꾸밈 규칙이 그대로 걸린다.
     글은 다시 그린 쪽에서 고칠 수 없다. 보기만 하는 창이다. */
  var phw = null, phTimer = null;

  function phHtml() {
    var c = document.documentElement.cloneNode(true);
    ['#yo-bar', '#yo-pan', '#yo-ph-wrap'].forEach(function (q) {
      var e = c.querySelector(q); if (e) e.remove();
    });
    // 편집기가 넣은 꾸밈만 뺀다 (사장님이 고친 꾸밈 yo-sheet 은 남긴다)
    var mine = c.querySelector('style');
    [].forEach.call(c.querySelectorAll('style'), function (e) {
      if (e.id !== 'yo-sheet' && /#yo-bar\{/.test(e.textContent)) e.remove();
    });
    [].forEach.call(c.querySelectorAll('[data-yo]'), function (e) {
      e.removeAttribute('data-yo'); e.removeAttribute('contenteditable');
      e.removeAttribute('spellcheck'); e.classList.remove('bad', 'yo-sel', 'yo-hi');
    });
    c.classList.remove('yo-ph');
    if (c.querySelector('body')) c.querySelector('body').style.paddingBottom = '';
    var base = '<base href="' + location.origin + location.pathname + '">';
    var head = c.querySelector('head');
    if (head) head.insertAdjacentHTML('afterbegin', base);
    return '<!doctype html>' + c.outerHTML;
  }
  function phDraw() {
    if (!phw) return;
    phw.querySelector('iframe').srcdoc = phHtml();
  }
  function phSoon() {
    if (!phw) return;
    clearTimeout(phTimer);
    phTimer = setTimeout(phDraw, 500);
  }

  document.getElementById('yo-ph').onclick = function () {
    if (phw) {
      phw.remove(); phw = null;
      document.documentElement.classList.remove('yo-ph');
      this.className = '';
      return;
    }
    this.className = 'on';
    phw = document.createElement('div');
    phw.id = 'yo-ph-wrap';
    phw.innerHTML = '<div id="yo-ph-bar"><span>휴대폰에서 이렇게 보입니다 · 390px</span>'
      + '<span style="flex:1"></span><button type="button" data-a="r">새로 그리기</button>'
      + '<button type="button" data-a="x">닫기</button></div>'
      + '<iframe sandbox="allow-same-origin" title="휴대폰 미리보기"></iframe>';
    document.body.appendChild(phw);
    document.documentElement.classList.add('yo-ph');
    phw.querySelector('#yo-ph-bar').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-a') === 'x') document.getElementById('yo-ph').click();
      else phDraw();
    });
    phDraw();
    say('오른쪽이 휴대폰 화면입니다. 글을 고치면 잠시 뒤 따라 바뀝니다.', 'ok');
  };

  /* ── 저장 ── */
  function changed() {
    var out = [];
    FILES.forEach(function (f) {
      if (!data[f]) return;
      if (JSON.stringify(data[f]) !== JSON.stringify(orig[f])) out.push(f);
    });
    return out;
  }
  function wordChanges() {
    var out = [];
    bind.forEach(function (b) {
      var a = get(orig[b.file], b.path), c = get(data[b.file], b.path);
      if (bare(a) !== bare(c)) out.push(b.path);
    });
    return out;
  }

  document.getElementById('yo-save').onclick = async function () {
    var btn = this;
    var files = changed();
    if (!files.length) { say('바뀐 게 없습니다.'); return; }

    var wc = wordChanges();
    if (wc.length && !wordMode) {
      say('글자가 바뀐 곳이 있어 저장하지 않았습니다 (' + wc.length + '군데).\n'
        + '되돌리거나 [글자도 고치기]를 켜고 다시 누르세요.', 'err');
      return;
    }
    if (wc.length && wordMode &&
        !confirm('글자가 바뀐 곳 ' + wc.length + '군데가 있습니다. 그대로 저장할까요?')) return;

    btn.disabled = true;
    try {
      // 그 사이 자동 글쓰기가 같은 파일을 건드렸는지 먼저 본다.
      // 건드렸으면 덮어쓰지 않고 멈춘다. (예전에 글이 통째로 날아간 적이 있어서다)
      say('깃헙이 그 사이 바뀌었는지 보는 중…');
      for (var q = 0; q < files.length; q++) {
        if (missing[files[q]]) continue;   // 아직 없던 파일이면 견줄 것이 없다
        var now = await gh('/contents/' + files[q] + '?ref=' + branch, { raw: true });
        if (now.replace(/\s+$/, '') !== (JSON.stringify(orig[files[q]], null, 2)).replace(/\s+$/, '')) {
          if (JSON.stringify(JSON.parse(now)) !== JSON.stringify(orig[files[q]])) {
            say('그 사이 ' + files[q] + ' 이(가) 바뀌었습니다. 덮어쓰지 않고 멈췄습니다.\n'
              + '자동 글쓰기가 돌았을 수 있습니다. 새로고침(F5)하고 다시 고쳐주세요.', 'err');
            btn.disabled = false;
            return;
          }
        }
      }

      say('저장하는 중…');
      var ref = await gh('/git/ref/heads/' + branch);
      var head = ref.object.sha;
      var commit = await gh('/git/commits/' + head);

      var tree = [];
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var blob = await gh('/git/blobs', {
          method: 'POST',
          body: { content: b64enc(JSON.stringify(data[f], null, 2) + '\n'), encoding: 'base64' }
        });
        tree.push({ path: f, mode: '100644', type: 'blob', sha: blob.sha });
      }
      var nt = await gh('/git/trees', {
        method: 'POST', body: { base_tree: commit.tree.sha, tree: tree }
      });
      var nc = await gh('/git/commits', {
        method: 'POST',
        body: { message: '줄바꿈 손질 (' + files.join(', ') + ')', tree: nt.sha, parents: [head] }
      });
      await gh('/git/refs/heads/' + branch, { method: 'PATCH', body: { sha: nc.sha } });

      say('올렸습니다. 사이트를 다시 짓는 중…', 'ok');
      await gh('/actions/workflows/' + WF + '/dispatches', {
        method: 'POST', body: { ref: branch }
      });

      files.forEach(function (f) { orig[f] = JSON.parse(JSON.stringify(data[f])); });
      dirty = false;
      [].forEach.call(document.querySelectorAll('[data-yo].bad'), function (e) { e.classList.remove('bad'); });
      count();
      say('다 됐습니다. 1분쯤 뒤에 새로고침하면 사이트에 그대로 보입니다.\n'
        + '(고친 파일: ' + files.join(', ') + ')', 'ok');
    } catch (e) {
      say('저장하지 못했습니다: ' + (e.message || e) + '\n사이트는 그대로입니다.', 'err');
      btn.disabled = false;
    }
  };

  window.addEventListener('beforeunload', function (e) {
    if (!dirty) return;
    e.preventDefault(); e.returnValue = '';
  });
})();
