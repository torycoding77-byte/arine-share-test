'use strict';

const CANDIDATES = [
  {
    id: 'single',
    name: '후보 1 · 사진 한 장',
    title: '점심엔 어떤 국수가 좋으세요?',
    body: '따뜻한 잔치국수와 새콤한 비빔국수.\n햇살 드는 창가에 두 그릇을 차렸어요.',
    photos: ['images/single-1.jpg'],
  },
  {
    id: 'triple',
    name: '후보 2 · 사진 세 장',
    title: '오늘의 국수, 세 장으로 만나 보세요',
    body: '첫 번째는 따뜻한 잔치국수, 두 번째는 새콤한 비빔국수.\n마지막 사진은 창가에 나란히 놓은 두 그릇이에요.',
    photos: ['images/triple-1.jpg', 'images/triple-2.jpg', 'images/triple-3.jpg'],
  },
];

const COMBOS = [
  { id: 'a', name: '(가) 사진+제목+본문', files: true, title: true, text: true },
  { id: 'b', name: '(나) 사진+본문', files: true, title: false, text: true },
  { id: 'c', name: '(다) 사진만', files: true, title: false, text: false },
  { id: 'd', name: '(라) 제목+본문만', files: false, title: true, text: true },
];

const PLACES = ['제목 칸', '본문 칸', '제목·본문 둘 다', '안 들어옴', '기타(메모에 적기)', '해당 없음(안 보냄)'];

const CHECKS = [
  { key: 'visible', label: '공유 메뉴에 네이버 블로그가 보였나', options: ['보임', '안 보임'] },
  { key: 'count', label: '블로그 앱에 들어온 사진 수', options: ['0장', '1장', '2장', '3장', '4장 이상', '해당 없음(안 보냄)'] },
  { key: 'order', label: '사진 순서 (큰 번호로 확인)', options: ['순서 맞음', '순서 틀림', '해당 없음(1장 이하)'] },
  { key: 'titlePos', label: '제목이 들어간 위치', options: PLACES },
  { key: 'bodyPos', label: '본문이 들어간 위치', options: PLACES },
  { key: 'category', label: '카테고리 선택 가능', options: ['가능', '불가', '확인 못 함'] },
  { key: 'direct', label: '붙여넣기·재첨부 없이 발행 직전 화면까지', options: ['갔음', '못 갔음'] },
  { key: 'memo', label: '메모 (이전 글 잔여, 줄바꿈 등)' },
];

const STORE = 'share-test-v1';
const state = load();

function load() {
  const empty = { appVersion: '', checks: {}, log: [] };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(STORE)) };
  } catch {
    return empty;
  }
}

// 블로그 앱에 다녀오면 브라우저가 페이지를 다시 읽을 수 있어 입력을 바로 저장한다.
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    /* 저장이 막힌 브라우저에서는 화면에만 남는다 */
  }
}

const $ = (selector) => document.querySelector(selector);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function now() {
  return new Date().toLocaleString('ko-KR', { hour12: false });
}

function renderLog() {
  const items = state.log.map((entry) => el('li', {}, `${entry.at} · ${entry.what} · ${entry.result}`));
  $('#log').replaceChildren(...items);
}

function addLog(what, result) {
  const entry = { at: now(), what, result };
  state.log.push(entry);
  save();
  renderLog();
  return entry;
}

function errorText(error) {
  return `${error.name}: ${error.message}`;
}

function shareData(candidate, combo, files) {
  const data = {};
  if (combo.files) data.files = files;
  if (combo.title) data.title = candidate.title;
  if (combo.text) data.text = candidate.body;
  return data;
}

function canShareText(data) {
  if (!navigator.share) return { ok: false, label: 'navigator.share 없음' };
  if (!navigator.canShare) return { ok: true, label: 'navigator.canShare 없음 (눌러서 확인)' };
  try {
    const ok = navigator.canShare(data);
    return { ok, label: `navigator.canShare = ${ok}` };
  } catch (error) {
    return { ok: false, label: `navigator.canShare 오류 (${errorText(error)})` };
  }
}

function share(what, data) {
  const entry = addLog(what, '공유 요청함 (결과 대기)');
  const finish = (result) => {
    entry.result = `${result} (${now()})`;
    save();
    renderLog();
  };
  // 사용자 터치 직후에 호출해야 하므로 앞에 await를 두지 않는다.
  let request;
  try {
    request = navigator.share(data);
  } catch (error) {
    request = Promise.reject(error);
  }
  request.then(
    () => finish('공유 창 넘김 성공 (입력·발행 여부는 알 수 없음)'),
    (error) => finish(error.name === 'AbortError' ? `취소 (${errorText(error)})` : `오류 (${errorText(error)})`),
  );
}

function checkField(key, check) {
  const saved = state.checks[key]?.[check.key] ?? '';
  const input = check.options
    ? el('select', {}, ...['', ...check.options].map((value) => el('option', { value }, value || '— 선택 —')))
    : el('input', { type: 'text', autocomplete: 'off' });
  input.value = saved;
  input.addEventListener('input', () => {
    state.checks[key] = { ...state.checks[key], [check.key]: input.value };
    save();
  });
  return el('label', {}, check.label, input);
}

async function loadFiles(candidate) {
  return Promise.all(candidate.photos.map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path} → HTTP ${response.status}`);
    const blob = await response.blob();
    return new File([blob], path.split('/').pop(), { type: 'image/jpeg' });
  }));
}

function renderCandidate(candidate) {
  const photos = el('div', { className: candidate.photos.length === 1 ? 'photos one' : 'photos' },
    ...candidate.photos.map((src, i) => el('img', { src, width: 1080, height: 1080, alt: `${candidate.name} 사진 ${i + 1}` })));
  const combos = COMBOS.map((combo) => {
    const key = `${candidate.id}-${combo.id}`;
    const can = el('p', { className: 'can' }, '사진 불러오는 중…');
    const button = el('button', { type: 'button', className: 'primary', disabled: true }, `${combo.name} 공유`);
    button.dataset.key = key;
    const checklist = el('details', {}, el('summary', {}, `확인표 ${combo.name}`), ...CHECKS.map((c) => checkField(key, c)));
    return { combo, can, button, node: el('div', { className: 'combo' }, can, button, checklist) };
  });

  $('#candidates').append(el('section', { className: 'card' },
    el('h2', {}, candidate.name),
    photos,
    el('p', { className: 'title' }, candidate.title),
    el('p', { className: 'body' }, candidate.body),
    ...combos.map((c) => c.node)));

  const enable = (files, loadError) => {
    for (const { combo, can, button } of combos) {
      if (combo.files && loadError) {
        can.textContent = `사진 불러오기 실패: ${loadError.message} — 새로고침 해 주세요`;
        continue;
      }
      const data = shareData(candidate, combo, files);
      const result = canShareText(data);
      can.textContent = result.label;
      // canShare가 false여도 실제 오류 메시지를 기록할 수 있게 버튼은 열어 둔다.
      button.disabled = !navigator.share;
      button.onclick = () => share(`${candidate.name} ${combo.name} [${result.label}]`, data);
    }
  };
  loadFiles(candidate).then((files) => enable(files), (error) => enable([], error));
}

function deviceText() {
  return state.device ? `${navigator.userAgent}\n${state.device}` : navigator.userAgent;
}

function buildReport() {
  const lines = [
    '[블로그 앱 공유 시험 결과]',
    `복사 시각: ${now()}`,
    `User-Agent: ${deviceText()}`,
    `블로그 앱 버전: ${state.appVersion || '(미입력)'}`,
    '',
    '== 확인표 ==',
  ];
  for (const candidate of CANDIDATES) {
    for (const combo of COMBOS) {
      const values = state.checks[`${candidate.id}-${combo.id}`] ?? {};
      lines.push(`# ${candidate.name} ${combo.name}`);
      if (!Object.values(values).some(Boolean)) {
        lines.push('  (미작성)');
        continue;
      }
      for (const check of CHECKS) lines.push(`  ${check.label}: ${values[check.key] || '(미입력)'}`);
    }
  }
  lines.push('', '== 시도 로그 ==');
  lines.push(...(state.log.length ? state.log.map((e) => `${e.at} · ${e.what} · ${e.result}`) : ['(없음)']));
  return lines.join('\n');
}

async function copyReport() {
  const text = buildReport();
  const area = $('#report');
  area.value = text;
  area.hidden = false;
  try {
    await navigator.clipboard.writeText(text);
    $('#copyStatus').textContent = '복사했습니다. 메신저나 메모에 붙여 넣어 보내 주세요.';
  } catch (error) {
    area.select();
    $('#copyStatus').textContent = `자동 복사 실패 (${errorText(error)}). 아래 글을 길게 눌러 전체 선택 후 복사하세요.`;
  }
}

function init() {
  const support = $('#support');
  if (navigator.share) {
    support.textContent = '이 브라우저에는 공유 기능(navigator.share)이 있습니다.';
  } else {
    support.textContent = '이 브라우저에는 공유 기능이 없습니다. 안드로이드폰의 Chrome에서 https 주소로 열어 주세요 (카카오톡 등 앱 안 브라우저 X).';
    support.classList.add('bad');
  }

  CANDIDATES.forEach(renderCandidate);

  $('#ua').textContent = deviceText();
  $('#ua').style.whiteSpace = 'pre-line';
  // 안드로이드 Chrome의 User-Agent는 기종·버전이 가려져 있어 따로 물어본다.
  navigator.userAgentData?.getHighEntropyValues(['model', 'platformVersion', 'uaFullVersion']).then((info) => {
    state.device = `기종: ${info.model || '(알 수 없음)'} / ${info.platform} ${info.platformVersion} / 브라우저 ${info.uaFullVersion}`;
    save();
    $('#ua').textContent = deviceText();
  }, () => {});

  const version = $('#appVersion');
  version.value = state.appVersion;
  version.addEventListener('input', () => {
    state.appVersion = version.value;
    save();
  });

  renderLog();
  $('#copy').addEventListener('click', copyReport);
  $('#reset').addEventListener('click', () => {
    if (!confirm('확인표와 로그를 모두 지울까요?')) return;
    try {
      localStorage.removeItem(STORE);
    } catch { /* 저장이 막혀 있으면 지울 것도 없다 */ }
    location.reload();
  });
}

init();
