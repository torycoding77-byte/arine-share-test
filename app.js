'use strict';

const HASHTAGS = '#단체도시락 #케이터링 #행사도시락 #회의도시락 #가상예시';

const CANDIDATES = [
  {
    id: 'single',
    name: '후보 1 · 사진 한 장',
    title: '📣 행사 날 점심, 단체 도시락으로 준비하세요',
    body: `가상 업체 ‘예시도시락’의 단체 도시락이에요.\n밥과 반찬을 칸칸이 담아 인원수대로 가져다드려요.\n${HASHTAGS}`,
    photos: ['images/single-1.jpg'],
  },
  {
    id: 'triple',
    name: '후보 2 · 사진 세 장',
    title: '📣 회의부터 야유회까지, 케이터링 세 가지',
    body: `첫 번째는 회의용 도시락, 두 번째는 야유회 도시락.\n마지막 사진은 행사용 케이터링 상차림이에요.\n${HASHTAGS}`,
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

// 사진만 공유하고 글은 클립보드로 옮기는 방식. copies 순서대로 복사한다.
const METHODS = [
  {
    id: 'a',
    name: '(가) 본문만 복사',
    button: '본문 복사 + 사진 공유',
    copies: (c) => [['본문', c.body]],
    guide: '블로그 앱에서 제목 칸은 직접 입력하고, 본문 칸을 길게 눌러 붙여넣기 하세요.',
  },
  {
    id: 'b',
    name: '(나) 제목 → 본문 차례로 복사',
    button: '제목·본문 차례로 복사 + 사진 공유',
    copies: (c) => [['제목', c.title], ['본문', c.body]],
    guide: '키보드의 클립보드(📋)를 열어 제목 칸에는 📣로 시작하는 글을, 본문 칸에는 긴 글을 고르세요. 클립보드 기록이 꺼져 있으면 먼저 켜야 합니다.',
  },
  {
    id: 'c',
    name: '(다) 한 덩어리로 복사',
    button: '제목+본문 한 번에 복사 + 사진 공유',
    copies: (c) => [['제목+본문', `${c.title}\n\n${c.body}`]],
    guide: '본문 칸에 한 번 붙여넣은 뒤, 첫 줄(제목)을 잘라내 제목 칸으로 옮기세요.',
  },
];

const COPY_CHECKS = [
  { key: 'pastes', label: '붙여넣기 몇 번 했나', options: ['0번', '1번', '2번', '3번', '4번 이상'] },
  { key: 'titleIn', label: '제목 칸에 제목이 들어갔나', options: ['붙여넣기로 들어감', '직접 입력함', '안 들어감'] },
  { key: 'trouble', label: '불편한 점' },
];

// 키보드 클립보드 기록이 첫 번째 글을 놓치지 않도록 두 복사 사이에 두는 간격(ms).
// 공유는 누른 뒤 약 5초 안에 불러야 하므로 짧게 둔다.
const COPY_GAP = 700;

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

// 성공하면 true. 실패는 로그에 남긴다.
async function copyText(what, label, text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    addLog(what, `${label} 복사 실패 (${errorText(error)})`);
    return false;
  }
}

async function copyThenShare(what, copies, files, status) {
  status.textContent = '복사 중…';
  for (const [i, [label, text]] of copies.entries()) {
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, COPY_GAP));
    if (!await copyText(what, label, text)) {
      status.textContent = `${label} 복사 실패 — 사진은 공유하지 않았습니다. 다시 눌러 주세요.`;
      return;
    }
  }
  const copied = copies.map(([label]) => label).join(' → ');
  addLog(what, `${copied} 복사됨`);
  status.textContent = `${copied} 복사됨. 공유 메뉴에서 네이버 블로그를 고르세요.`;
  share(what, { files });
}

function renderCopyCandidate(candidate) {
  const waiting = [];
  const methods = METHODS.map((method) => {
    const key = `${candidate.id}-copy-${method.id}`;
    const what = `[복사] ${candidate.name} ${method.name}`;
    const status = el('p', { className: 'can', role: 'status' });
    const button = el('button', { type: 'button', className: 'primary', disabled: true }, `${method.name.slice(0, 3)} ${method.button}`);
    button.dataset.key = key;
    waiting.push({ button, run: (files) => copyThenShare(what, method.copies(candidate), files, status) });
    const nodes = [button, el('p', { className: 'hint' }, method.guide)];

    if (method.id === 'b') {
      // 한 번에 연속 복사·공유가 폰에서 안 될 때 쓰는 두 단계 방식.
      const first = el('button', { type: 'button', className: 'secondary' }, '① 제목 복사');
      const second = el('button', { type: 'button', className: 'secondary', disabled: true }, '② 본문 복사 + 사진 공유');
      first.dataset.key = `${key}-step1`;
      second.dataset.key = `${key}-step2`;
      first.onclick = async () => {
        if (!await copyText(`${what} 두 단계`, '제목', candidate.title)) {
          status.textContent = '제목 복사 실패 — 다시 눌러 주세요.';
          return;
        }
        addLog(`${what} 두 단계`, '제목 복사됨');
        status.textContent = '제목 복사됨. 이어서 ②를 누르세요.';
      };
      waiting.push({ button: second, run: (files) => copyThenShare(`${what} 두 단계`, [['본문', candidate.body]], files, status) });
      nodes.push(el('p', { className: 'hint' }, '위 버튼으로 제목이 기록에 안 남거나 공유 창이 안 뜨면, ①② 두 번 눌러 해 보세요.'), first, second);
    }

    const checklist = el('details', {}, el('summary', {}, `확인표 ${method.name}`), ...COPY_CHECKS.map((c) => checkField(key, c)));
    return el('div', { className: 'combo' }, ...nodes, status, checklist);
  });

  const loading = el('p', { className: 'can' }, '사진 불러오는 중…');
  $('#copyCandidates').append(el('section', { className: 'card' },
    el('h2', {}, candidate.name),
    renderPhotos(candidate),
    el('p', { className: 'title' }, candidate.title),
    el('p', { className: 'body' }, candidate.body),
    loading,
    ...methods));

  loadFiles(candidate).then((files) => {
    loading.remove();
    for (const { button, run } of waiting) {
      button.disabled = !navigator.share;
      button.onclick = () => run(files);
    }
  }, (error) => {
    loading.textContent = `사진 불러오기 실패: ${error.message} — 새로고침 해 주세요`;
  });
}

function renderPhotos(candidate) {
  return el('div', { className: candidate.photos.length === 1 ? 'photos one' : 'photos' },
    ...candidate.photos.map((src, i) => el('img', { src, width: 1080, height: 1080, alt: `${candidate.name} 사진 ${i + 1}` })));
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
    renderPhotos(candidate),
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
  ];
  const addChecks = (heading, key, checks) => {
    const values = state.checks[key] ?? {};
    lines.push(`# ${heading}`);
    if (!Object.values(values).some(Boolean)) {
      lines.push('  (미작성)');
      return;
    }
    for (const check of checks) lines.push(`  ${check.label}: ${values[check.key] || '(미입력)'}`);
  };
  lines.push('== 확인표: 사진 공유 + 글 복사 ==');
  for (const candidate of CANDIDATES) {
    for (const method of METHODS) addChecks(`${candidate.name} ${method.name}`, `${candidate.id}-copy-${method.id}`, COPY_CHECKS);
  }
  lines.push('', '== 확인표: 한 번에 공유 ==');
  for (const candidate of CANDIDATES) {
    for (const combo of COMBOS) addChecks(`${candidate.name} ${combo.name}`, `${candidate.id}-${combo.id}`, CHECKS);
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

  CANDIDATES.forEach(renderCopyCandidate);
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
