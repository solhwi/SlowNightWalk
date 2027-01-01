// 스테이지 테스트: 봇으로 걸으며 잰 값을 내보낸다. 실행은 stage-report.sh. PART/PARTS = 나눠 돌리는 번호, ONLY = 스테이지 id나 번호
// 늦은 봇(LAGS 프레임)은 모든 입력이 그만큼 늦게 들어간다. 여기서 막히면 타이밍이 빡빡한 곳일 가능성이 있다
let LAG = 0, queue = [], M = null;
const LAGS = [6, 12];
tick = (k = {}, n = 1) => {
  while (n-- > 0) {
    queue.push(k); const now = queue.length > LAG ? queue.shift() : {};
    for (const a of ['left', 'right', 'up', 'jump', 'down', 'act', 'use']) { if (now[a] && !keys[a]) pressed[a] = true; keys[a] = !!now[a]; }
    const still = !Object.values(now).some(Boolean), useP = pressed.use, was = P.kind;
    advance();
    if (M) {
      const street = !!W.parent, c = street ? -1 : W.L.chunks.findLastIndex(c => mid(P)[0] >= c.x * TS);
      M.t++; if (street) M.street++; else M.chunks[c] = (M.chunks[c] || 0) + 1;
      if (M.kind !== P.kind) { M.swap++; M.kind = P.kind; } M.forms.add(P.kind);
      if (useP && P.near) M.use++;
      M.still = still ? M.still + 1 : 0; if (M.still > M.wait) { M.wait = M.still; M.waitAt = c; }
      if (!street) { if (M.cp !== W.cpChunk) { M.cp = W.cpChunk; M.since = 0; } if (++M.since > M.far) { M.far = M.since; M.farAt = c; } }
    }
    while ($modal?.e.matches('.talk')) $modal.e.querySelector('button').click();
    if (P.dead > 0) fail('실수');
  }
};
function walk(id, lag) {
  while ($modal) ui.close(); mode = 'play'; LAG = lag; queue = []; for (const k in keys) keys[k] = pressed[k] = false;
  save = newSave(); save.done = STAGES.slice(0, STAGES.indexOf(id)); save.forms = friendsAt(id);
  M = { t: 0, street: 0, swap: 0, use: 0, still: 0, wait: 0, since: 0, far: 0, cp: -1, chunks: {}, forms: new Set() };
  let bad = '';
  try { startStage(id); M.kind = P.kind; PLAY[id](); if (!$modal) fail('깃발에 닿지 않음'); }
  catch (e) { const c = W.parent ? '히든 스트리트' : W.L.chunks[W.L.chunks.findLastIndex(c => mid(P)[0] >= c.x * TS)]?.name; bad = `${c || '?'}: ${e.message}`; }
  const m = M; M = null; m.bad = bad; m.name = i => parseLevel(id).chunks[i]?.name || i; return m;
}
const list = STAGES.filter(id => !ONLY.length || ONLY.includes(id) || ONLY.includes(String(stepOf(id) + 1)) && !id.startsWith('r_'));
list.forEach((id, i) => {
  if (i % PARTS !== PART) return;
  const m = walk(id, 0), late = LAGS.map(l => walk(id, l).bad), s = f => Math.round(f / 60), top = Object.entries(m.chunks).sort((a, b) => b[1] - a[1])[0] || [0, 0];
  print([String(STAGES.indexOf(id)).padStart(2, '0'), id, id.startsWith('r_') ? '샛길' : stepOf(id) + 1, nameOf(id), m.bad ? '막힘 ' + m.bad : '통과', s(m.t), s(m.street), m.swap, m.use, `${s(top[1])} ${m.name(top[0])}`, `${s(m.wait)} ${m.waitAt < 0 ? '히든 스트리트' : m.name(m.waitAt)}`, `${s(m.far)} ${m.name(m.farAt)}`, friendsAt(id).concat(words(id, 'friend')).filter(k => !m.forms.has(k)).map(k => FORMS[k].name).join('·') || '-', ...late.map(b => b || '통과')].join(' | '));
});
