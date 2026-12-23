(function () {
  'use strict';

  const W = window.WEDDING;
  // 이 파일(assets/js/app.js)의 위치를 기준으로 이미지 경로를 정한다 (어느 주소에서 열어도 동일)
  const IMG_ROOT = new URL('../img/', document.currentScript.src).href;
  const IMG_BASE = `${IMG_ROOT}photos/`;
  const ICON_BASE = `${IMG_ROOT}icons/`;

  const DAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];
  const DAYS_EN = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const MONTHS_EN = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY',
    'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, '0');

  // 모든 문구는 textContent 로만 넣는다 (innerHTML 사용 안 함)
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // 문구에서 **별표 두 개**로 감싼 부분만 굵게 표시한다
  function elBold(tag, className, text) {
    const node = el(tag, className);
    text.split('**').forEach((part, i) => {
      if (part) node.append(i % 2 ? el('strong', '', part) : part);
    });
    return node;
  }

  /* ---------- 날짜 (한국 시간 기준) ---------- */

  const d = W.date;
  const weddingAt = Date.UTC(d.year, d.month - 1, d.day, d.hour - 9, d.minute);
  const weekday = new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay();

  function formatTime(h, m) {
    const ampm = h < 12 ? '오전' : '오후';
    return `${ampm} ${h % 12 || 12}시${m ? ` ${m}분` : ''}`;
  }

  function daysLeft() {
    const kst = new Date(Date.now() + 9 * 3600e3);
    const today = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate());
    return Math.round((Date.UTC(d.year, d.month - 1, d.day) - today) / 86400e3);
  }

  const left = daysLeft();
  const couple = `${W.groom.firstName} ♥ ${W.bride.firstName}`;

  const fields = {
    'groom.name': W.groom.name,
    'groom.firstName': W.groom.firstName,
    'groom.enName': W.groom.enName,
    'bride.name': W.bride.name,
    'bride.firstName': W.bride.firstName,
    'bride.enName': W.bride.enName,
    'date.full': `${d.year}년 ${d.month}월 ${d.day}일 ${DAYS_KO[weekday]}요일`,
    'date.time': formatTime(d.hour, d.minute),
    'date.dot': `${d.year}.${pad(d.month)}.${pad(d.day)}`,
    'date.en': `${DAYS_EN[weekday]}, ${MONTHS_EN[d.month - 1]} ${d.day}, ${d.year}`,
    'date.year': String(d.year),
    'date.month': pad(d.month),
    'date.day': pad(d.day),
    'date.monthEn': MONTHS_EN[d.month - 1],
    'date.weekdayEn': DAYS_EN[weekday].slice(0, 3),
    'venue.name': W.venue.name,
    'venue.hall': W.venue.hall,
    'venue.address': W.venue.address,
    'venue.tel': W.venue.tel,
    'dday': left > 0 ? `D-${left}` : left === 0 ? 'D-DAY' : `D+${-left}`,
    'dday.text': left > 0 ? `${couple}의 결혼식이 ${left}일 남았습니다.`
      : left === 0 ? `오늘은 ${couple}의 결혼식 날입니다.`
        : `${couple}의 결혼식이 ${-left}일 지났습니다.`
  };

  function bindFields() {
    $$('[data-bind]').forEach((node) => {
      const value = fields[node.dataset.bind];
      if (value != null) node.textContent = value;
    });
    $$('[data-photo]').forEach((img) => {
      const key = img.dataset.photo;
      const file = key === 'cover' ? W.photos.cover : W.photos.gallery[Number(key)];
      if (file) img.src = IMG_BASE + file;
    });
    document.title = W.share.title;
  }

  /* ---------- 인사말, 혼주 ---------- */

  function renderGreeting() {
    const root = $('#greeting');
    if (!root) return;
    W.greeting.forEach((stanza) => {
      const p = el('p');
      stanza.forEach((line, i) => {
        if (i) p.appendChild(document.createElement('br'));
        p.appendChild(document.createTextNode(line));
      });
      root.appendChild(p);
    });
  }

  function renderFamily() {
    const root = $('#family');
    if (!root) return;
    [W.groom, W.bride].forEach((person) => {
      const row = el('p', 'family-row');
      const rel = el('span', 'family-rel');
      rel.append(el('span', 'family-of', '의'), ' ', el('span', 'family-kind', person.relation));
      row.append(
        el('span', 'family-parents', `${person.father} · ${person.mother}`),
        rel,
        el('strong', 'family-name', person.firstName)
      );
      root.appendChild(row);
    });
  }

  /* ---------- 달력, 카운트다운 ---------- */

  function renderCalendar() {
    const root = $('#calendar');
    if (!root) return;
    const first = new Date(Date.UTC(d.year, d.month - 1, 1)).getUTCDay();
    const last = new Date(Date.UTC(d.year, d.month, 0)).getUTCDate();

    const head = el('div', 'cal-head');
    DAYS_KO.forEach((w, i) => head.appendChild(el('span', i === 0 ? 'is-sun' : i === 6 ? 'is-sat' : '', w)));

    const grid = el('div', 'cal-grid');
    for (let i = 0; i < first; i += 1) grid.appendChild(el('span'));
    for (let day = 1; day <= last; day += 1) {
      const col = (first + day - 1) % 7;
      const cls = [col === 0 && 'is-sun', col === 6 && 'is-sat', day === d.day && 'is-day'].filter(Boolean).join(' ');
      const cell = el('span', cls, String(day));
      if (day === d.day) cell.setAttribute('aria-label', `${d.month}월 ${day}일 결혼식`);
      grid.appendChild(cell);
    }
    root.append(head, grid);
  }

  function startCountdown() {
    const root = $('#countdown');
    if (!root) return;
    const units = {};
    $$('[data-unit]', root).forEach((node) => { units[node.dataset.unit] = node; });
    const tick = () => {
      const diff = Math.max(0, weddingAt - Date.now());
      const s = Math.floor(diff / 1000);
      if (units.d) units.d.textContent = String(Math.floor(s / 86400));
      if (units.h) units.h.textContent = pad(Math.floor(s / 3600) % 24);
      if (units.m) units.m.textContent = pad(Math.floor(s / 60) % 60);
      if (units.s) units.s.textContent = pad(s % 60);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- 갤러리, 라이트박스 ---------- */

  const GALLERY_STEP = 9;
  let lightbox;

  function buildLightbox() {
    const root = el('div', 'lightbox');
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '사진 크게 보기');

    const img = el('img', 'lightbox-img');
    img.alt = '';
    const count = el('p', 'lightbox-count');
    const close = el('button', 'lightbox-close', '×');
    const prev = el('button', 'lightbox-prev', '‹');
    const next = el('button', 'lightbox-next', '›');
    close.setAttribute('aria-label', '닫기');
    prev.setAttribute('aria-label', '이전 사진');
    next.setAttribute('aria-label', '다음 사진');
    [close, prev, next].forEach((b) => { b.type = 'button'; });
    root.append(img, count, close, prev, next);
    document.body.appendChild(root);

    const state = { srcs: [], index: 0, opener: null };

    function show(i) {
      const n = state.srcs.length;
      state.index = (i + n) % n;
      img.src = state.srcs[state.index];
      count.textContent = `${state.index + 1} / ${n}`;
    }
    function open(srcs, i, opener) {
      state.srcs = srcs;
      state.opener = opener;
      show(i);
      root.hidden = false;
      document.body.classList.add('is-locked');
      close.focus();
    }
    function hide() {
      root.hidden = true;
      document.body.classList.remove('is-locked');
      if (state.opener) state.opener.focus();
    }

    close.addEventListener('click', hide);
    prev.addEventListener('click', () => show(state.index - 1));
    next.addEventListener('click', () => show(state.index + 1));
    root.addEventListener('click', (e) => { if (e.target === root) hide(); });
    document.addEventListener('keydown', (e) => {
      if (root.hidden) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowLeft') show(state.index - 1);
      if (e.key === 'ArrowRight') show(state.index + 1);
    });

    let startX = null;
    root.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (startX == null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(state.index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    return { open };
  }

  function renderGallery() {
    const root = $('#gallery');
    if (!root) return;
    const srcs = W.photos.gallery.map((file) => IMG_BASE + file);
    const items = [];
    srcs.forEach((src, i) => {
      const btn = el('button', 'gallery-item');
      btn.type = 'button';
      btn.setAttribute('aria-label', `사진 ${i + 1} 크게 보기`);
      const img = el('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        if (!lightbox) lightbox = buildLightbox();
        lightbox.open(srcs, i, btn);
      });
      if (i >= GALLERY_STEP) btn.hidden = true;
      items.push(btn);
      root.appendChild(btn);
    });
    if (srcs.length <= GALLERY_STEP) return;

    // 3x3 씩 더 보여주고, 모두 펼친 뒤에는 접기
    let shown = GALLERY_STEP;
    const more = el('button', 'btn gallery-more');
    more.type = 'button';
    more.setAttribute('aria-controls', 'gallery');
    const update = () => {
      const rest = srcs.length - shown;
      more.textContent = rest > 0 ? `사진 더보기 (+${rest})` : '사진 접기';
      more.setAttribute('aria-expanded', String(rest <= 0));
    };
    more.addEventListener('click', () => {
      if (shown < srcs.length) {
        const from = shown;
        shown = Math.min(shown + GALLERY_STEP, srcs.length);
        items.slice(from, shown).forEach((n) => { n.hidden = false; });
      } else {
        shown = GALLERY_STEP;
        items.slice(shown).forEach((n) => { n.hidden = true; });
        root.scrollIntoView({ block: 'start' });
      }
      update();
    });
    update();
    (root.closest('.filmstrip') || root).after(more);
  }

  /* ---------- 지도 앱 바로가기 ---------- */

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const enc = encodeURIComponent;
  const APP_NAME = location.hostname || 'wedding-invitation';

  const MAP_APPS = [
    {
      id: 'kakao', label: '카카오맵', icon: 'kakaomap.png',
      scheme: 'kakaomap',
      path: (v) => `route?ep=${v.lat},${v.lng}&by=CAR`,
      androidPackage: 'net.daum.android.map',
      iosStore: 'https://apps.apple.com/kr/app/id304608425',
      web: (v) => `https://map.kakao.com/link/to/${enc(v.name.replace(/,/g, ' '))},${v.lat},${v.lng}`
    },
    {
      id: 'tmap', label: '티맵', icon: 'tmap.png',
      scheme: 'tmap',
      path: (v) => `route?rGoName=${enc(v.name)}&rGoX=${v.lng}&rGoY=${v.lat}`,
      androidPackage: 'com.skt.tmap.ku',
      iosStore: 'https://apps.apple.com/kr/app/id431589174',
      web: null
    },
    {
      id: 'naver', label: '네이버 지도', icon: 'navermap.png',
      scheme: 'nmap',
      path: (v) => `route/car?dlat=${v.lat}&dlng=${v.lng}&dname=${enc(v.name)}&appname=${enc(APP_NAME)}`,
      androidPackage: 'com.nhn.android.nmap',
      iosStore: 'https://apps.apple.com/kr/app/id311867728',
      web: (v) => `https://map.naver.com/p/search/${enc(v.address)}`
    }
  ];

  // iOS: 앱 스킴 호출 후 1.5초 안에 화면이 바뀌지 않으면 앱이 없는 것으로 보고 대체 주소로 이동
  function openWithFallback(appUrl, fallbackUrl) {
    let left = false;
    const onHide = () => { if (document.hidden) left = true; };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    setTimeout(() => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
      if (!left && !document.hidden) location.href = fallbackUrl;
    }, 1500);
    location.href = appUrl;
  }

  // v: 목적지 { name, address, lat, lng } (기본값 예식장)
  function launchMap(app, v = W.venue) {
    const webUrl = app.web ? app.web(v) : null;

    if (isAndroid) {
      // intent 스킴: 앱이 없으면 웹 지도(없으면 플레이스토어)로 자동 이동
      const fallback = webUrl || `https://play.google.com/store/apps/details?id=${app.androidPackage}`;
      location.href = `intent://${app.path(v)}#Intent;scheme=${app.scheme};package=${app.androidPackage};`
        + `S.browser_fallback_url=${enc(fallback)};end`;
      return;
    }
    if (isIOS) {
      openWithFallback(`${app.scheme}://${app.path(v)}`, webUrl || app.iosStore);
      return;
    }
    if (webUrl) {
      window.open(webUrl, '_blank', 'noopener');
    } else {
      toast(`${app.label} 길안내는 휴대폰에서 이용할 수 있습니다.`);
    }
  }

  function fillMapButtons(root, dest) {
    MAP_APPS.forEach((app) => {
      const btn = el('button', `map-btn map-btn--${app.id}`);
      btn.type = 'button';
      btn.setAttribute('aria-label', `${dest.name} ${app.label} 길찾기`);
      const mark = el('img', 'map-mark');
      mark.src = ICON_BASE + app.icon;
      mark.alt = '';
      btn.append(mark, el('span', 'map-label', app.label));
      btn.addEventListener('click', () => launchMap(app, dest));
      root.appendChild(btn);
    });
  }

  function renderMapButtons() {
    const root = $('#map-buttons');
    if (root) fillMapButtons(root, W.venue);
  }

  function renderMap() {
    const root = $('#map');
    if (!root) return;
    if (!W.kakaoMapKey) {
      root.classList.add('map--sketch');
      root.removeAttribute('role');
      root.removeAttribute('aria-label');
      root.replaceChildren(buildSketch('route'));
      return;
    }
    const script = document.createElement('script');
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${enc(W.kakaoMapKey)}&autoload=false`;
    script.onload = () => {
      window.kakao.maps.load(() => {
        root.replaceChildren();
        const pos = new window.kakao.maps.LatLng(W.venue.lat, W.venue.lng);
        const map = new window.kakao.maps.Map(root, { center: pos, level: 3 });
        new window.kakao.maps.Marker({ position: pos, map });
        map.setZoomable(false);
      });
    };
    document.head.appendChild(script);
  }

  function renderTransport() {
    const root = $('#transport');
    if (!root) return;
    W.transport.forEach((t) => {
      const item = el('div', 'transport-item');
      item.appendChild(el('h3', 'transport-label', t.label));
      t.lines.forEach((line) => item.appendChild(el('p', 'transport-line', line)));
      root.appendChild(item);
    });
  }

  /* ---------- 안내사항 (식사 / 교통) ---------- */

  const SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, String(v)));
    if (text != null) node.textContent = text;
    return node;
  }

  // 약도: 페이지웨딩 공식 약도를 북쪽이 위로 오게 옮긴 개략도 (실제 축척 아님)
  // mode: 'route' 오시는 길(차, 지하철 동선) / 'parking' 교통 탭(주차장, 셔틀)
  function buildSketch(mode) {
    const isRoute = mode === 'route';
    const svg = svgEl('svg', {
      viewBox: '0 0 340 250', class: 'sketch-svg', role: 'img',
      'aria-label': isRoute
        ? `약도. 용인IC에서 백옥대로를 따라 내려와 사거리에서 유턴하면 오른쪽에 ${W.venue.name}가 있습니다. 고진역에서는 경안천 다리를 건너 걸어서 2분 거리입니다.`
        : `약도. 백옥대로 옆에 ${W.venue.name}와 제1주차장이 있고, 경안천과 고진역 건너 경안천로 옆에 제2주차장과 셔틀버스 정류장이 있습니다.`
    });
    const add = (...nodes) => nodes.forEach((n) => svg.appendChild(n));

    const defs = svgEl('defs');
    const arrow = (kind) => {
      const marker = svgEl('marker', { id: `sk-arrow-${kind}`, viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 10, markerHeight: 10, orient: 'auto', markerUnits: 'userSpaceOnUse' });
      marker.appendChild(svgEl('path', { d: 'M3,1.2 L7,5 L3,8.8', class: `sk-arrow sk-arrow--${kind}` }));
      defs.appendChild(marker);
    };
    (isRoute ? ['car', 'walk'] : ['shuttle']).forEach(arrow);

    // 배경, 경안천, 도로(백옥대로, 경안천로, 다리), 경전철
    add(
      defs,
      svgEl('rect', { width: 340, height: 250, class: 'sk-block' }),
      svgEl('path', { d: 'M142,250 V196 L215,0', class: 'sk-river' }),
      svgEl('path', { d: 'M34,0 V250', class: 'sk-street sk-street--main' }),
      svgEl('path', { d: 'M208,250 V196 L276,0', class: 'sk-street' }),
      svgEl('path', { d: 'M34,196 H340', class: 'sk-street' }),
      svgEl('path', { d: 'M172,250 V196 L245,0', class: 'sk-rail' }),
      svgEl('text', { transform: `translate(31 ${isRoute ? 208 : 34}) rotate(90)`, class: 'sk-road-label' }, '백옥대로'),
      svgEl('text', { transform: 'translate(264 22) rotate(109)', class: 'sk-road-label' }, '경안천로'),
      svgEl('text', { transform: 'translate(201 26) rotate(110)', class: 'sk-road-label' }, '경안천'),
      svgEl('text', { x: 50, y: 16, class: 'sk-road-label' }, '↑ 용인IC 방면'),
      svgEl('text', { x: 50, y: 240, class: 'sk-road-label' }, '↓ 용인터미널 방면')
    );

    // 예식장
    add(
      svgEl('rect', { x: 50, y: 104, width: 98, height: 42, rx: 4, class: 'sk-venue' }),
      svgEl('text', { x: 99, y: 129, class: 'sk-venue-text' }, W.venue.name)
    );

    if (isRoute) {
      // 차: 용인IC → 사거리 유턴 → 예식장 / 도보: 고진역 → 다리 → 예식장
      add(
        svgEl('path', { d: 'M28.5,4 V190 A5.5,5.5 0 0 0 39.5,190 V132 Q39.5,125 46.5,125 H47', class: 'sk-route sk-route--car', 'marker-end': 'url(#sk-arrow-car)' }),
        svgEl('path', { d: 'M178,180 V188 Q178,196 170,196 H120 Q112,196 112,188 V150', class: 'sk-route sk-route--walk', 'marker-end': 'url(#sk-arrow-walk)' }),
        svgEl('text', { x: 50, y: 188, class: 'sk-label' }, '유턴'),
        svgEl('text', { x: 106, y: 168, class: 'sk-label sk-label--end' }, '도보 2분'),
        svgEl('circle', { cx: 55, cy: 216, r: 4, class: 'sk-landmark' }),
        svgEl('text', { x: 64, y: 219.5, class: 'sk-label sk-label--muted' }, 'S-OIL 주유소'),
        svgEl('circle', { cx: 268, cy: 100, r: 4, class: 'sk-landmark' }),
        svgEl('text', { x: 277, y: 103.5, class: 'sk-label sk-label--muted' }, '제2주차장')
      );
    } else {
      // 제1·제2주차장, 셔틀 정류장과 이동 경로 (제2주차장 → 다리 → 예식장)
      add(
        svgEl('path', { d: 'M284,133 H236 Q230,133 228,138.7 L210.6,188.4 Q208,196 200,196 H42 Q34,196 34,188 V133 Q34,125 42,125 H47', class: 'sk-route', 'marker-end': 'url(#sk-arrow-shuttle)' }),
        svgEl('circle', { cx: 62, cy: 164, r: 10, class: 'sk-badge' }),
        svgEl('text', { x: 62, y: 167.5, class: 'sk-badge-text' }, 'P1'),
        svgEl('text', { x: 77, y: 168, class: 'sk-label' }, '제1주차장'),
        svgEl('rect', { x: 262, y: 60, width: 72, height: 58, rx: 4, class: 'sk-lot' }),
        svgEl('circle', { cx: 298, cy: 80, r: 12, class: 'sk-badge' }),
        svgEl('text', { x: 298, y: 83.5, class: 'sk-badge-text' }, 'P2'),
        svgEl('text', { x: 298, y: 108, class: 'sk-label sk-label--center' }, '제2주차장'),
        svgEl('rect', { x: 284, y: 124, width: 28, height: 18, rx: 4, class: 'sk-stop' }),
        svgEl('text', { x: 298, y: 136.5, class: 'sk-stop-text' }, '셔틀'),
        svgEl('text', { x: 298, y: 156, class: 'sk-label sk-label--center' }, '셔틀 정류장')
      );
    }

    // 고진역, 버스 정류장, 방위
    add(
      svgEl('rect', { x: 163, y: 163, width: 38, height: 17, rx: 8.5, class: 'sk-station' }),
      svgEl('text', { x: 182, y: 175, class: 'sk-stop-text' }, '고진역'),
      svgEl('circle', { cx: 55, cy: 81, r: 4, class: 'sk-landmark' }),
      svgEl('text', { x: 64, y: 84.5, class: 'sk-label sk-label--muted' }, '고진역입구 정류장'),
      svgEl('path', { d: 'M322,217 L327,229 L322,225.5 L317,229 Z', class: 'sk-north' }),
      svgEl('text', { x: 322, y: 241, class: 'sk-north-text' }, 'N')
    );
    return svg;
  }

  function buildLegend() {
    const ul = el('ul', 'sketch-legend');
    [['p1', '제1주차장'], ['p2', '제2주차장'], ['stop', '셔틀 정류장'], ['route', '셔틀 이동 경로(개략)']].forEach(([key, label]) => {
      const li = el('li');
      const mark = el('span', `legend-mark legend-mark--${key}`);
      mark.setAttribute('aria-hidden', 'true');
      li.append(mark, document.createTextNode(label));
      ul.appendChild(li);
    });
    return ul;
  }

  function parkingCard(pk, shuttle) {
    const card = el('div', 'parking');
    const head = el('div', 'parking-head');
    head.append(el('span', 'sk-chip', pk.id.toUpperCase()), el('h3', 'parking-name', pk.name));
    const address = el('p', 'parking-address', pk.address);
    const copy = el('button', 'text-btn', '복사');
    copy.type = 'button';
    copy.setAttribute('aria-label', `${pk.name} 주소 복사`);
    copy.addEventListener('click', () => copyText(pk.address, `${pk.name} 주소를 복사했습니다.`));
    address.appendChild(copy);
    const notes = el('ul', 'parking-notes');
    pk.notes.forEach((n) => notes.appendChild(el('li', null, n)));
    card.append(head, el('p', 'parking-place', pk.place), address, notes);

    if (shuttle) {
      const box = el('div', 'shuttle');
      box.appendChild(el('p', 'shuttle-title', '셔틀버스 안내'));
      shuttle.lines.forEach((line) => box.appendChild(el('p', 'shuttle-line', line)));
      card.appendChild(box);
    }
    const nav = el('div', 'map-buttons map-buttons--compact');
    fillMapButtons(nav, pk);
    card.appendChild(nav);
    return card;
  }

  function renderMealPanel(panel) {
    const m = W.info.meal;
    if (m.intro) panel.appendChild(el('p', 'info-intro', m.intro));
    const dl = el('dl', 'info-list');
    m.items.forEach((item) => {
      const row = el('div', 'info-row');
      row.append(el('dt', null, item.label), el('dd', null, item.text));
      dl.appendChild(row);
    });
    panel.appendChild(dl);
  }

  function renderTrafficPanel(panel) {
    const t = W.info.traffic;
    if (t.intro) panel.appendChild(elBold('p', 'info-intro', t.intro));
    const figure = el('figure', 'sketch');
    figure.append(buildSketch('parking'), buildLegend());
    panel.appendChild(figure);
    t.parkings.forEach((pk) => panel.appendChild(parkingCard(pk, pk.id === 'p2' ? t.shuttle : null)));
  }

  function renderInfo() {
    const root = $('#info');
    if (!root || !W.info) return;
    const tabs = [
      { id: 'meal', label: '식사', render: renderMealPanel },
      { id: 'traffic', label: '교통', render: renderTrafficPanel }
    ].filter((t) => W.info[t.id]);
    if (tabs.length < 2) {
      const only = el('div', 'info-single');
      tabs.forEach((t) => t.render(only));
      root.appendChild(only);
      return;
    }
    const list = el('div', 'tabs');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', '안내사항');
    const buttons = [];
    const panels = [];

    function select(idx) {
      buttons.forEach((b, i) => {
        const on = i === idx;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
    }

    tabs.forEach((t, i) => {
      const btn = el('button', 'tab', t.label);
      btn.type = 'button';
      btn.id = `tab-${t.id}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-controls', `panel-${t.id}`);
      btn.addEventListener('click', () => select(i));
      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(next);
        buttons[next].focus();
      });
      const panel = el('div', 'tab-panel');
      panel.id = `panel-${t.id}`;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', btn.id);
      panel.tabIndex = 0;
      t.render(panel);
      buttons.push(btn);
      panels.push(panel);
      list.appendChild(btn);
    });
    root.append(list, ...panels);
    select(0);
  }

  /* ---------- 방명록 저장 ---------- */

  const API_URL = (W.api && W.api.endpoint) || '';

  // payload 가 있으면 저장(POST), 없으면 조회(GET). API 주소가 없으면 아무것도 저장하지 않는다.
  async function api(type, payload) {
    if (!API_URL) return payload ? { ok: true } : { ok: true, entries: [] };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      // text/plain 으로 보내야 Apps Script 가 CORS 사전 요청 없이 받는다
      const res = payload
        ? await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ type, ...payload }),
          signal: ctrl.signal
        })
        : await fetch(`${API_URL}?type=${enc(type)}`, { signal: ctrl.signal });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'request_failed');
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  let uid = 0;
  function input(type, name, props = {}) {
    const node = el(type === 'textarea' ? 'textarea' : 'input', 'input');
    if (type !== 'textarea') node.type = type;
    node.name = name;
    node.id = `f-${name}-${++uid}`;
    Object.assign(node, props);
    return node;
  }

  function field(label, control) {
    const wrap = el('div', 'field');
    const lab = el('label', 'field-label', label);
    lab.htmlFor = control.id;
    wrap.append(lab, control);
    return wrap;
  }

  // 스팸 봇용 숨김 칸 (사람은 비워 둠)
  function honeypot() {
    const wrap = el('div', 'hp');
    wrap.setAttribute('aria-hidden', 'true');
    const hp = el('input');
    hp.type = 'text';
    hp.name = 'website';
    hp.tabIndex = -1;
    hp.autocomplete = 'off';
    wrap.appendChild(hp);
    return wrap;
  }

  function demoNote() {
    return el('p', 'demo-note', '미리보기 모드입니다. 입력한 내용은 저장되지 않습니다.');
  }

  const GUESTBOOK_STEP = 5;

  function formatDate(iso) {
    const t = new Date(iso);
    if (Number.isNaN(t.getTime())) return '';
    const kst = new Date(t.getTime() + 9 * 3600e3);
    return `${kst.getUTCFullYear()}.${pad(kst.getUTCMonth() + 1)}.${pad(kst.getUTCDate())}`;
  }

  function renderGuestbook() {
    const root = $('#guestbook');
    if (!root) return;

    const form = el('form', 'guestbook-form');
    form.noValidate = true;
    const name = input('text', 'name', { maxLength: 20, placeholder: '이름' });
    const message = input('textarea', 'message', { maxLength: 300, rows: 4, placeholder: '두 사람에게 축하 메시지를 남겨 주세요.' });
    const counter = el('p', 'char-count', '0 / 300');
    message.addEventListener('input', () => { counter.textContent = `${message.value.length} / 300`; });
    const messageField = field('메시지', message);
    messageField.appendChild(counter);
    const error = el('p', 'form-error');
    error.setAttribute('role', 'alert');
    const submit = el('button', 'btn btn--solid btn--block', '방명록 남기기');
    submit.type = 'submit';
    form.append(field('이름', name), messageField, honeypot(), error, submit);
    if (!API_URL) form.appendChild(demoNote());

    const list = el('ul', 'guestbook-list');
    const more = el('button', 'btn gb-more');
    more.type = 'button';
    more.hidden = true;
    root.append(form, list, more);

    let entries = [];
    let shown = GUESTBOOK_STEP;
    function draw() {
      list.replaceChildren();
      if (!entries.length) list.appendChild(el('li', 'gb-empty', '첫 번째 축하 메시지를 남겨 주세요.'));
      entries.slice(0, shown).forEach((entry) => {
        const li = el('li', 'gb-item');
        const meta = el('div', 'gb-meta');
        meta.append(el('span', 'gb-name', entry.name), el('time', 'gb-date', formatDate(entry.createdAt)));
        li.append(meta, el('p', 'gb-message', entry.message));
        list.appendChild(li);
      });
      const rest = entries.length - shown;
      more.hidden = rest <= 0;
      more.textContent = `메시지 더보기 (${rest})`;
    }
    more.addEventListener('click', () => {
      shown += GUESTBOOK_STEP;
      draw();
    });

    list.appendChild(el('li', 'gb-empty', '방명록을 불러오는 중입니다.'));
    api('guestbook')
      .then((data) => { entries = (data.entries || []).concat(W.guestbookSamples || []); draw(); })
      .catch(() => { list.replaceChildren(el('li', 'gb-empty', '방명록을 불러오지 못했습니다.')); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: name.value.trim(),
        message: message.value.trim(),
        website: new FormData(form).get('website') || ''
      };
      if (!payload.name || !payload.message) {
        error.textContent = '이름과 메시지를 모두 입력해 주세요.';
        return;
      }
      error.textContent = '';
      submit.disabled = true;
      try {
        await api('guestbook', payload);
        entries.unshift({ name: payload.name, message: payload.message, createdAt: new Date().toISOString() });
        draw();
        form.reset();
        counter.textContent = '0 / 300';
        toast('방명록을 남겼습니다.');
      } catch (err) {
        error.textContent = '등록하지 못했습니다. 잠시 후 다시 시도해 주세요.';
      } finally {
        submit.disabled = false;
      }
    });
  }

  /* ---------- 계좌번호 ---------- */

  function renderAccounts() {
    const root = $('#accounts');
    if (!root) return;
    [['groom', '신랑측 계좌번호'], ['bride', '신부측 계좌번호']].forEach(([key, title], idx) => {
      const box = el('div', 'acc');
      const head = el('button', 'acc-head');
      head.type = 'button';
      head.setAttribute('aria-expanded', 'false');
      head.setAttribute('aria-controls', `acc-body-${idx}`);
      head.append(el('span', 'acc-title', title), el('span', 'acc-icon'));

      const body = el('div', 'acc-body');
      body.id = `acc-body-${idx}`;
      body.hidden = true;
      W.accounts[key].forEach((a) => {
        const row = el('div', 'acc-row');
        const info = el('div', 'acc-info');
        info.append(el('p', 'acc-name', `${a.role} ${a.name}`), el('p', 'acc-num', `${a.bank} ${a.number}`));
        const copy = el('button', 'acc-copy', '복사');
        copy.type = 'button';
        copy.setAttribute('aria-label', `${a.role} ${a.name} 계좌번호 복사`);
        copy.addEventListener('click', () => copyText(`${a.bank} ${a.number}`, '계좌번호를 복사했습니다.'));
        row.append(info, copy);
        body.appendChild(row);
      });

      head.addEventListener('click', () => {
        const open = head.getAttribute('aria-expanded') === 'true';
        head.setAttribute('aria-expanded', String(!open));
        body.hidden = open;
      });
      box.append(head, body);
      root.appendChild(box);
    });
  }

  /* ---------- 복사, 공유, 토스트 ---------- */

  let toastNode;
  let toastTimer;
  function toast(message) {
    if (!toastNode) {
      toastNode = el('div', 'toast');
      toastNode.setAttribute('role', 'status');
      toastNode.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastNode);
    }
    toastNode.textContent = message;
    toastNode.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastNode.classList.remove('is-show'), 2000);
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const area = el('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    toast(message);
  }

  const actions = {
    'copy-address': () => copyText(W.venue.address, '주소를 복사했습니다.'),
    'copy-link': () => copyText(location.href, '청첩장 링크를 복사했습니다.'),
    'call-venue': () => { location.href = `tel:${W.venue.tel.replace(/[^0-9+]/g, '')}`; },
    share: async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: W.share.title, text: W.share.text, url: location.href });
        } catch (e) { /* 사용자가 공유를 취소한 경우 */ }
      } else {
        actions['copy-link']();
      }
    }
  };

  function bindActions() {
    $$('[data-action]').forEach((btn) => {
      const fn = actions[btn.dataset.action];
      if (fn) btn.addEventListener('click', fn);
    });
  }

  /* ---------- 스크롤 등장 효과 ---------- */

  function revealOnScroll() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach((n) => io.observe(n));
  }

  bindFields();
  renderGreeting();
  renderFamily();
  renderCalendar();
  startCountdown();
  renderGallery();
  renderMap();
  renderMapButtons();
  renderTransport();
  renderInfo();
  renderGuestbook();
  renderAccounts();
  bindActions();
  revealOnScroll();
})();
